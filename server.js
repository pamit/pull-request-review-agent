import dotenv from "dotenv";
dotenv.config();

import express from "express";
import { getPullDiff, postReview } from "./github.js";
import { reviewPullDiff } from "./reviewer.js";
import { formatReview } from "./formatter.js";

const app = express();
app.use(express.json());
const port = 3000;

app.post("/webhook", async (req, res) => {
  const { action, pull_request, repository } = req.body;

  // Only trigger when a PR is opened or updated
  if (action !== "opened" && action !== "synchronize") {
    console.log(`Skipping pull request ${pull_request.number} because it is not opened or synchronized (${action})`);
    return res.sendStatus(200);
  }

  const owner = repository.owner.login;
  const repo = repository.name;
  const prNumber = pull_request.number;

  console.log(`Acknowledging pull request ${prNumber} to GitHub...`);
  // Immediately respond to GitHub so it doesn't time out.
  // 202 Accepted tells GitHub "We got it, and we are working on it".
  res.sendStatus(202);

  // Kick off the heavy processing asynchronously in the background
  (async () => {
    try {
      console.log(`Processing pull request ${prNumber} for ${owner}/${repo} in background...`);

      const diff = await getPullDiff(owner, repo, prNumber);

      const review = await reviewPullDiff(diff);

      await postReview(owner, repo, prNumber, formatReview(review));

      console.log(`Successfully posted review for pull request ${prNumber}`);
    } catch (error) {
      console.error(`Error processing background review for PR ${prNumber}:`, error);
    }
  })(); // The () at the end immediately executes this async block
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

