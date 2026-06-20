import dotenv from "dotenv";
dotenv.config();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const BASE_URL = 'https://api.github.com';
const PULL_DIFF_PATH = '/repos/{owner}/{repo}/pulls/{pull_number}';
const PULL_REVIEW_PATH = '/repos/{owner}/{repo}/pulls/{pull_number}/reviews';

export async function getPullDiff(owner, repo, pullNumber) {
  console.log(`Getting pull diff for ${owner}/${repo}#${pullNumber}`);

  const path = PULL_DIFF_PATH
    .replace('{owner}', owner)
    .replace('{repo}', repo)
    .replace('{pull_number}', pullNumber.toString());

  const response = await fetch(BASE_URL + path, {
    headers: {
      'X-GitHub-Api-Version': '2026-03-10',
      'User-Agent': 'github-pull-request-review-agent',
      'Authorization': `Bearer ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github.v3.diff',
    },
  });

  console.log(`Pull diff response: ${response.statusText}`);

  if (!response.ok) {
    console.log(await response.text());
    throw new Error(`Failed to get pull diff: ${response.statusText}`);
  }

  const diff = await response.text();

  return diff;
}

export async function postReview(owner, repo, pullNumber, review) {
  console.log(`Posting review for ${owner}/${repo}#${pullNumber}`);

  if (!review) {
    throw new Error("Review is required");
  }

  const path = PULL_REVIEW_PATH
    .replace('{owner}', owner)
    .replace('{repo}', repo)
    .replace('{pull_number}', pullNumber.toString());

  const response = await fetch(BASE_URL + path, {
    headers: {
      'Authorization': `Bearer ${GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
    },
    method: 'POST',
    body: JSON.stringify({
      body:review,
      event: "COMMENT", // "COMMENT" | "APPROVE" | "REQUEST_CHANGES"
    }),
  });

  console.log(`Review response: ${response.statusText}`);

  if (!response.ok) {
    throw new Error(`Failed to post review: ${response.statusText}`);
  }

  return await response.json();
}
