export function formatReview(review) {
  console.log(`Formatting review...`);

  const issuesList = review.issues || [];

  let issuesMarkdown = "_No issues identified. Great job!_";

  if (issuesList.length > 0) {
    issuesMarkdown = issuesList
      .map(i => {
        // Fallback defaults in case Gemini misses a field
        const severity = i.severity ? `[${i.severity.toUpperCase()}]` : '[INFO]';
        const file = i.file ? ` \`${i.file}\`` : '';
        const line = i.line ? ` line ${i.line}` : '';
        const comment = i.comment || 'No details provided.';

        return `- **${severity}**${file}${line}: ${comment}`;
      })
      .join("\n");
  }

  const approvalStatus = review.approved ? "✅ **Approved**" : "❌ **Changes Requested**";

  return `## 🤖 AI Pull Request Review ${review.model}

**Summary:** ${review.summary || "No summary provided."}
**Status:** ${approvalStatus}

### 🔍 Issues
${issuesMarkdown}

### 💬 Overall Feedback
${review.overall_feedback || "No additional feedback."}`;
}
