import React, { useState, useEffect, useRef } from "react";

const GITHUB_API_BASE = "https://api.github.com";

const ENDPOINTS = [
  {
    category: "Users",
    icon: "\u{1F464}",
    endpoints: [
      { label: "Get a user", method: "GET", path: "/users/{username}", params: ["username"], query: [] },
      { label: "Get authenticated user", method: "GET", path: "/user", params: [], query: [] },
      { label: "List users", method: "GET", path: "/users", params: [], query: ["per_page", "page", "since"] },
      { label: "Get user repos", method: "GET", path: "/users/{username}/repos", params: ["username"], query: ["type", "sort", "direction", "per_page", "page"] },
      { label: "Get user followers", method: "GET", path: "/users/{username}/followers", params: ["username"], query: ["per_page", "page"] },
      { label: "List users followed by user", method: "GET", path: "/users/{username}/following", params: ["username"], query: ["per_page", "page"] },
      { label: "Get user gists", method: "GET", path: "/users/{username}/gists", params: ["username"], query: ["since", "per_page", "page"] },
      { label: "Get user organizations", method: "GET", path: "/users/{username}/orgs", params: ["username"], query: ["per_page", "page"] },
      { label: "Get user starred repos", method: "GET", path: "/users/{username}/starred", params: ["username"], query: ["sort", "direction", "per_page", "page"] },
      { label: "Get user subscriptions", method: "GET", path: "/users/{username}/subscriptions", params: ["username"], query: ["per_page", "page"] },
      { label: "Get user events", method: "GET", path: "/users/{username}/events", params: ["username"], query: ["per_page", "page"] },
      { label: "Get user public events", method: "GET", path: "/users/{username}/events/public", params: ["username"], query: ["per_page", "page"] },
      { label: "Get user received events", method: "GET", path: "/users/{username}/received_events", params: ["username"], query: ["per_page", "page"] },
    ],
  },
  {
    category: "Repositories",
    icon: "\u{1F4E6}",
    endpoints: [
      { label: "Get a repository", method: "GET", path: "/repos/{owner}/{repo}", params: ["owner", "repo"], query: [] },
      { label: "List organization repos", method: "GET", path: "/orgs/{org}/repos", params: ["org"], query: ["type", "sort", "direction", "per_page", "page"] },
      { label: "List user repos", method: "GET", path: "/users/{username}/repos", params: ["username"], query: ["type", "sort", "direction", "per_page", "page"] },
      { label: "List public repos", method: "GET", path: "/repositories", params: [], query: ["since", "per_page", "page"] },
      { label: "List repo languages", method: "GET", path: "/repos/{owner}/{repo}/languages", params: ["owner", "repo"], query: [] },
      { label: "List repo tags", method: "GET", path: "/repos/{owner}/{repo}/tags", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "List repo branches", method: "GET", path: "/repos/{owner}/{repo}/branches", params: ["owner", "repo"], query: ["protected", "per_page", "page"] },
      { label: "Get a branch", method: "GET", path: "/repos/{owner}/{repo}/branches/{branch}", params: ["owner", "repo", "branch"], query: [] },
      { label: "List repo contributors", method: "GET", path: "/repos/{owner}/{repo}/contributors", params: ["owner", "repo"], query: ["anon", "per_page", "page"] },
      { label: "List repo forks", method: "GET", path: "/repos/{owner}/{repo}/forks", params: ["owner", "repo"], query: ["sort", "per_page", "page"] },
      { label: "List repo topics", method: "GET", path: "/repos/{owner}/{repo}/topics", params: ["owner", "repo"], query: [] },
      { label: "Get repo content", method: "GET", path: "/repos/{owner}/{repo}/contents/{path}", params: ["owner", "repo", "path"], query: ["ref"] },
      { label: "Get repo README", method: "GET", path: "/repos/{owner}/{repo}/readme", params: ["owner", "repo"], query: ["ref"] },
      { label: "List repo collaborators", method: "GET", path: "/repos/{owner}/{repo}/collaborators", params: ["owner", "repo"], query: ["permission", "affiliation", "per_page", "page"] },
      { label: "Get repo license", method: "GET", path: "/repos/{owner}/{repo}/license", params: ["owner", "repo"], query: [] },
    ],
  },
  {
    category: "Issues",
    icon: "\u{1F41B}",
    endpoints: [
      { label: "List issues", method: "GET", path: "/issues", params: [], query: ["filter", "state", "labels", "sort", "direction", "since", "per_page", "page"] },
      { label: "List repo issues", method: "GET", path: "/repos/{owner}/{repo}/issues", params: ["owner", "repo"], query: ["milestone", "state", "assignee", "creator", "mentioned", "labels", "sort", "direction", "since", "per_page", "page"] },
      { label: "Get an issue", method: "GET", path: "/repos/{owner}/{repo}/issues/{issue_number}", params: ["owner", "repo", "issue_number"], query: [] },
      { label: "List issue comments", method: "GET", path: "/repos/{owner}/{repo}/issues/{issue_number}/comments", params: ["owner", "repo", "issue_number"], query: ["since", "per_page", "page"] },
      { label: "List issue events", method: "GET", path: "/repos/{owner}/{repo}/issues/{issue_number}/events", params: ["owner", "repo", "issue_number"], query: ["per_page", "page"] },
      { label: "List issue labels", method: "GET", path: "/repos/{owner}/{repo}/labels", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "Get a label", method: "GET", path: "/repos/{owner}/{repo}/labels/{name}", params: ["owner", "repo", "name"], query: [] },
      { label: "List milestones", method: "GET", path: "/repos/{owner}/{repo}/milestones", params: ["owner", "repo"], query: ["state", "sort", "direction", "per_page", "page"] },
      { label: "Get a milestone", method: "GET", path: "/repos/{owner}/{repo}/milestones/{milestone_number}", params: ["owner", "repo", "milestone_number"], query: [] },
      { label: "List timeline events", method: "GET", path: "/repos/{owner}/{repo}/issues/{issue_number}/timeline", params: ["owner", "repo", "issue_number"], query: ["per_page", "page"] },
    ],
  },
  {
    category: "Pull Requests",
    icon: "\u{1F500}",
    endpoints: [
      { label: "List pull requests", method: "GET", path: "/repos/{owner}/{repo}/pulls", params: ["owner", "repo"], query: ["state", "head", "base", "sort", "direction", "per_page", "page"] },
      { label: "Get a pull request", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}", params: ["owner", "repo", "pull_number"], query: [] },
      { label: "List PR commits", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/commits", params: ["owner", "repo", "pull_number"], query: ["per_page", "page"] },
      { label: "List PR files", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/files", params: ["owner", "repo", "pull_number"], query: ["per_page", "page"] },
      { label: "List PR reviewers", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/requested_reviewers", params: ["owner", "repo", "pull_number"], query: [] },
      { label: "List PR reviews", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/reviews", params: ["owner", "repo", "pull_number"], query: ["per_page", "page"] },
      { label: "Get a review", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/reviews/{review_id}", params: ["owner", "repo", "pull_number", "review_id"], query: [] },
      { label: "List PR review comments", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/comments", params: ["owner", "repo", "pull_number"], query: ["sort", "direction", "since", "per_page", "page"] },
      { label: "Check if PR merged", method: "GET", path: "/repos/{owner}/{repo}/pulls/{pull_number}/merge", params: ["owner", "repo", "pull_number"], query: [] },
    ],
  },
  {
    category: "Commits & Git Data",
    icon: "\u{1F4DD}",
    endpoints: [
      { label: "List commits", method: "GET", path: "/repos/{owner}/{repo}/commits", params: ["owner", "repo"], query: ["sha", "path", "author", "since", "until", "per_page", "page"] },
      { label: "Get a commit", method: "GET", path: "/repos/{owner}/{repo}/commits/{ref}", params: ["owner", "repo", "ref"], query: ["per_page", "page"] },
      { label: "List branches for HEAD", method: "GET", path: "/repos/{owner}/{repo}/commits/{ref}/branches-where-head", params: ["owner", "repo", "ref"], query: [] },
      { label: "List commit comments", method: "GET", path: "/repos/{owner}/{repo}/comments", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "Get a commit comment", method: "GET", path: "/repos/{owner}/{repo}/comments/{comment_id}", params: ["owner", "repo", "comment_id"], query: [] },
      { label: "Compare two commits", method: "GET", path: "/repos/{owner}/{repo}/compare/{base}...{head}", params: ["owner", "repo", "base", "head"], query: ["per_page", "page"] },
      { label: "Get a blob", method: "GET", path: "/repos/{owner}/{repo}/git/blobs/{file_sha}", params: ["owner", "repo", "file_sha"], query: [] },
      { label: "Get a tree", method: "GET", path: "/repos/{owner}/{repo}/git/trees/{tree_sha}", params: ["owner", "repo", "tree_sha"], query: ["recursive"] },
      { label: "Get a reference", method: "GET", path: "/repos/{owner}/{repo}/git/ref/{ref}", params: ["owner", "repo", "ref"], query: [] },
      { label: "List references", method: "GET", path: "/repos/{owner}/{repo}/git/refs/{namespace}", params: ["owner", "repo", "namespace"], query: ["per_page", "page"] },
      { label: "Get a tag", method: "GET", path: "/repos/{owner}/{repo}/git/tags/{tag_sha}", params: ["owner", "repo", "tag_sha"], query: [] },
      { label: "Get a commit (Git)", method: "GET", path: "/repos/{owner}/{repo}/git/commits/{commit_sha}", params: ["owner", "repo", "commit_sha"], query: [] },
    ],
  },
  {
    category: "Releases",
    icon: "\u{1F680}",
    endpoints: [
      { label: "List releases", method: "GET", path: "/repos/{owner}/{repo}/releases", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "Get a release", method: "GET", path: "/repos/{owner}/{repo}/releases/{release_id}", params: ["owner", "repo", "release_id"], query: [] },
      { label: "Get latest release", method: "GET", path: "/repos/{owner}/{repo}/releases/latest", params: ["owner", "repo"], query: [] },
      { label: "Get release by tag", method: "GET", path: "/repos/{owner}/{repo}/releases/tags/{tag}", params: ["owner", "repo", "tag"], query: [] },
      { label: "List release assets", method: "GET", path: "/repos/{owner}/{repo}/releases/{release_id}/assets", params: ["owner", "repo", "release_id"], query: ["per_page", "page"] },
      { label: "Get a release asset", method: "GET", path: "/repos/{owner}/{repo}/releases/assets/{asset_id}", params: ["owner", "repo", "asset_id"], query: [] },
    ],
  },
  {
    category: "Organizations",
    icon: "\u{1F3E2}",
    endpoints: [
      { label: "Get an organization", method: "GET", path: "/orgs/{org}", params: ["org"], query: [] },
      { label: "List organizations", method: "GET", path: "/organizations", params: [], query: ["since", "per_page", "page"] },
      { label: "List org members", method: "GET", path: "/orgs/{org}/members", params: ["org"], query: ["filter", "role", "per_page", "page"] },
      { label: "Get org membership", method: "GET", path: "/orgs/{org}/memberships/{username}", params: ["org", "username"], query: [] },
      { label: "List org repos", method: "GET", path: "/orgs/{org}/repos", params: ["org"], query: ["type", "sort", "direction", "per_page", "page"] },
      { label: "List org teams", method: "GET", path: "/orgs/{org}/teams", params: ["org"], query: ["per_page", "page"] },
      { label: "Get a team", method: "GET", path: "/orgs/{org}/teams/{team_slug}", params: ["org", "team_slug"], query: [] },
      { label: "List team members", method: "GET", path: "/orgs/{org}/teams/{team_slug}/members", params: ["org", "team_slug"], query: ["role", "per_page", "page"] },
      { label: "List team repos", method: "GET", path: "/orgs/{org}/teams/{team_slug}/repos", params: ["org", "team_slug"], query: ["per_page", "page"] },
      { label: "List org events", method: "GET", path: "/orgs/{org}/events", params: ["org"], query: ["per_page", "page"] },
      { label: "List org issues", method: "GET", path: "/orgs/{org}/issues", params: ["org"], query: ["filter", "state", "labels", "sort", "direction", "since", "per_page", "page"] },
    ],
  },
  {
    category: "Search",
    icon: "\u{1F50D}",
    endpoints: [
      { label: "Search repositories", method: "GET", path: "/search/repositories", params: [], query: ["q", "sort", "order", "per_page", "page"], requiredQuery: ["q"] },
      { label: "Search code", method: "GET", path: "/search/code", params: [], query: ["q", "sort", "order", "per_page", "page"], requiredQuery: ["q"] },
      { label: "Search issues", method: "GET", path: "/search/issues", params: [], query: ["q", "sort", "order", "per_page", "page"], requiredQuery: ["q"] },
      { label: "Search users", method: "GET", path: "/search/users", params: [], query: ["q", "sort", "order", "per_page", "page"], requiredQuery: ["q"] },
      { label: "Search commits", method: "GET", path: "/search/commits", params: [], query: ["q", "sort", "order", "per_page", "page"], requiredQuery: ["q"] },
      { label: "Search topics", method: "GET", path: "/search/topics", params: [], query: ["q", "per_page", "page"], requiredQuery: ["q"] },
      { label: "Search labels", method: "GET", path: "/search/labels", params: [], query: ["repository_id", "q", "sort", "order", "per_page", "page"], requiredQuery: ["q"] },
    ],
  },
  {
    category: "Stats & Activity",
    icon: "\u{1F4CA}",
    endpoints: [
      { label: "Get repo stats (code frequency)", method: "GET", path: "/repos/{owner}/{repo}/stats/code_frequency", params: ["owner", "repo"], query: [] },
      { label: "Get repo stats (commit activity)", method: "GET", path: "/repos/{owner}/{repo}/stats/commit_activity", params: ["owner", "repo"], query: [] },
      { label: "Get repo stats (contributors)", method: "GET", path: "/repos/{owner}/{repo}/stats/contributors", params: ["owner", "repo"], query: [] },
      { label: "Get repo stats (participation)", method: "GET", path: "/repos/{owner}/{repo}/stats/participation", params: ["owner", "repo"], query: [] },
      { label: "Get repo stats (punch card)", method: "GET", path: "/repos/{owner}/{repo}/stats/punch_card", params: ["owner", "repo"], query: [] },
      { label: "List stargazers", method: "GET", path: "/repos/{owner}/{repo}/stargazers", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "List watchers", method: "GET", path: "/repos/{owner}/{repo}/subscribers", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "List trending (notifications)", method: "GET", path: "/notifications", params: [], query: ["all", "participating", "since", "before", "per_page", "page"] },
      { label: "List public events", method: "GET", path: "/events", params: [], query: ["per_page", "page"] },
      { label: "List repo events", method: "GET", path: "/repos/{owner}/{repo}/events", params: ["owner", "repo"], query: ["per_page", "page"] },
      { label: "List network events", method: "GET", path: "/networks/{owner}/{repo}/events", params: ["owner", "repo"], query: ["per_page", "page"] },
    ],
  },
  {
    category: "Checks & Deployments",
    icon: "\u{2705}",
    endpoints: [
      { label: "List check suites", method: "GET", path: "/repos/{owner}/{repo}/check-suites/{check_suite_id}", params: ["owner", "repo", "check_suite_id"], query: [] },
      { label: "List check runs", method: "GET", path: "/repos/{owner}/{repo}/check-suites/{check_suite_id}/check-runs", params: ["owner", "repo", "check_suite_id"], query: ["check_name", "status", "filter", "per_page", "page"] },
      { label: "Get a check run", method: "GET", path: "/repos/{owner}/{repo}/check-runs/{check_run_id}", params: ["owner", "repo", "check_run_id"], query: [] },
      { label: "List deployments", method: "GET", path: "/repos/{owner}/{repo}/deployments", params: ["owner", "repo"], query: ["ref", "task", "environment", "per_page", "page"] },
      { label: "Get a deployment", method: "GET", path: "/repos/{owner}/{repo}/deployments/{deployment_id}", params: ["owner", "repo", "deployment_id"], query: [] },
      { label: "List deployment statuses", method: "GET", path: "/repos/{owner}/{repo}/deployments/{deployment_id}/statuses", params: ["owner", "repo", "deployment_id"], query: ["per_page", "page"] },
      { label: "Get deployment status", method: "GET", path: "/repos/{owner}/{repo}/deployments/{deployment_id}/statuses/{status_id}", params: ["owner", "repo", "deployment_id", "status_id"], query: [] },
      { label: "List workflow runs", method: "GET", path: "/repos/{owner}/{repo}/actions/runs", params: ["owner", "repo"], query: ["actor", "branch", "event", "status", "per_page", "page"] },
      { label: "Get a workflow run", method: "GET", path: "/repos/{owner}/{repo}/actions/runs/{run_id}", params: ["owner", "repo", "run_id"], query: [] },
      { label: "List workflow jobs", method: "GET", path: "/repos/{owner}/{repo}/actions/runs/{run_id}/jobs", params: ["owner", "repo", "run_id"], query: ["filter", "per_page", "page"] },
      { label: "Get a job", method: "GET", path: "/repos/{owner}/{repo}/actions/jobs/{job_id}", params: ["owner", "repo", "job_id"], query: [] },
    ],
  },
  {
    category: "Meta / Misc",
    icon: "\u{2139}\uFE0F",
    endpoints: [
      { label: "Get GitHub meta", method: "GET", path: "/meta", params: [], query: [] },
      { label: "Get GitHub API root", method: "GET", path: "/", params: [], query: [] },
      { label: "Get emojis", method: "GET", path: "/emojis", params: [], query: [] },
      { label: "List public gists", method: "GET", path: "/gists/public", params: [], query: ["since", "per_page", "page"] },
      { label: "List starred gists", method: "GET", path: "/gists/starred", params: [], query: ["since", "per_page", "page"] },
      { label: "Get a gist", method: "GET", path: "/gists/{gist_id}", params: ["gist_id"], query: [] },
      { label: "List gist comments", method: "GET", path: "/gists/{gist_id}/comments", params: ["gist_id"], query: ["per_page", "page"] },
      { label: "Get a gist comment", method: "GET", path: "/gists/{gist_id}/comments/{comment_id}", params: ["gist_id", "comment_id"], query: [] },
      { label: "List gist forks", method: "GET", path: "/gists/{gist_id}/forks", params: ["gist_id"], query: ["per_page", "page"] },
      { label: "Get a gist revision", method: "GET", path: "/gists/{gist_id}/{sha}", params: ["gist_id", "sha"], query: [] },
      { label: "Get license", method: "GET", path: "/licenses/{license}", params: ["license"], query: [] },
      { label: "List licenses", method: "GET", path: "/licenses", params: [], query: [] },
      { label: "Get a code of conduct", method: "GET", path: "/codes_of_conduct/{key}", params: ["key"], query: [] },
      { label: "List codes of conduct", method: "GET", path: "/codes_of_conduct", params: [], query: [] },
      { label: "Get rate limit status", method: "GET", path: "/rate_limit", params: [], query: [] },
      { label: "Get Octocat", method: "GET", path: "/octocat", params: [], query: [] },
      { label: "Get Zen", method: "GET", path: "/zen", params: [], query: [] },
    ],
  },
];

const QUERY_PARAM_DESCRIPTIONS = {
  per_page: "Results per page (max 100)",
  page: "Page number",
  since: "Only show results after this ID or timestamp",
  sort: "Sort field",
  direction: "Sort direction (asc/desc)",
  state: "State (open/closed/all)",
  filter: "Filter type",
  labels: "Comma-separated label names",
  type: "Type of items",
  q: "Search query",
  order: "Order (desc/asc)",
  sha: "SHA or branch to start from",
  path: "File path",
  author: "GitHub login or email",
  until: "Only commits before this date",
  ref: "Branch name or commit SHA",
  recursive: "1 to get tree recursively",
  head: "Branch name for head",
  base: "Branch name for base",
  milestone: "Milestone number",
  assignee: "Assignee login",
  creator: "Creator login",
  mentioned: "Mentioned user login",
  protected: "Filter protected branches",
  anon: "Include anonymous contributors (1)",
  role: "Filter by role (member/all)",
  affiliation: "Affiliation filter",
  permission: "Permission level",
  all: "Show all notifications (1)",
  participating: "Only participating (1)",
  before: "Only before this date",
  check_name: "Filter by check name",
  status: "Filter by status",
  environment: "Filter by environment",
  task: "Filter by task",
  actor: "Filter by actor",
  branch: "Filter by branch",
  event: "Filter by event",
  repository_id: "Repository ID",
  since_id: "Only results after this ID",
};

export default function GitHubFinder() {
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [paramValues, setParamValues] = useState({});
  const [queryValues, setQueryValues] = useState({});
  const [token, setToken] = useState(() => localStorage.getItem("gh_token") || "");
  const [response, setResponse] = useState(null);
  const [responseTime, setResponseTime] = useState(null);
  const [rateLimit, setRateLimit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [activeMobileTab, setActiveMobileTab] = useState("endpoints");
  const [responseTab, setResponseTab] = useState("response");
  const responseRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("gh_token", token);
  }, [token]);

  const toggleCategory = (cat) => {
    setExpandedCategory(expandedCategory === cat ? null : cat);
  };

  const selectEndpoint = (ep) => {
    setSelectedEndpoint(ep);
    setResponse(null);
    setError("");
    setValidationErrors({});
    setResponseTime(null);
    setRateLimit(null);

    const initialParams = {};
    ep.params.forEach((p) => {
      initialParams[p] = paramValues[p] || "";
    });
    setParamValues((prev) => ({ ...prev, ...initialParams }));

    const initialQuery = {};
    ep.query.forEach((q) => {
      initialQuery[q] = queryValues[q] || "";
    });
    setQueryValues((prev) => ({ ...prev, ...initialQuery }));

    if (window.innerWidth < 768) {
      setActiveMobileTab("builder");
    }
  };

  const handleParamChange = (name, value) => {
    setParamValues((prev) => ({ ...prev, [name]: value }));
    setValidationErrors((prev) => ({ ...prev, [name]: false }));
  };

  const handleQueryChange = (name, value) => {
    setQueryValues((prev) => ({ ...prev, [name]: value }));
  };

  const buildUrl = () => {
    if (!selectedEndpoint) return "";
    let url = GITHUB_API_BASE + selectedEndpoint.path;
    selectedEndpoint.params.forEach((p) => {
      url = url.replace(`{${p}}`, encodeURIComponent(paramValues[p] || `{${p}}`));
    });
    const queryParts = [];
    selectedEndpoint.query.forEach((q) => {
      if (queryValues[q]) {
        queryParts.push(`${q}=${encodeURIComponent(queryValues[q])}`);
      }
    });
    if (queryParts.length > 0) {
      url += "?" + queryParts.join("&");
    }
    return url;
  };

  const validate = () => {
    if (!selectedEndpoint) return false;
    const errors = {};
    let valid = true;

    selectedEndpoint.params.forEach((p) => {
      if (!paramValues[p] || !paramValues[p].trim()) {
        errors[p] = true;
        valid = false;
      }
    });

    const requiredQuery = selectedEndpoint.requiredQuery || [];
    requiredQuery.forEach((q) => {
      if (!queryValues[q] || !queryValues[q].trim()) {
        errors[q] = true;
        valid = false;
      }
    });

    setValidationErrors(errors);
    return valid;
  };

  const sendRequest = async () => {
    if (!validate()) return;

    setLoading(true);
    setError("");
    setResponse(null);
    setResponseTime(null);
    setRateLimit(null);

    const url = buildUrl();
    const headers = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const start = performance.now();
    try {
      const res = await fetch(url, { headers });
      const elapsed = Math.round(performance.now() - start);
      setResponseTime(elapsed);

      const remaining = res.headers.get("X-RateLimit-Remaining");
      const limit = res.headers.get("X-RateLimit-Limit");
      if (remaining !== null && limit !== null) {
        setRateLimit({ remaining, limit });
      }

      if (res.status === 204) {
        setResponse({ status: res.status, body: "No Content (204)" });
      } else {
        const contentType = res.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const data = await res.json();
          setResponse({ status: res.status, body: data });
        } else {
          const text = await res.text();
          setResponse({ status: res.status, body: text });
        }
      }
    } catch (err) {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyJson = () => {
    if (!response) return;
    const text = typeof response.body === "object" ? JSON.stringify(response.body, null, 2) : String(response.body);
    navigator.clipboard.writeText(text);
  };

  const highlightJson = (obj, depth = 0) => {
    if (obj === null || obj === undefined) {
      return <span className="json-null">null</span>;
    }
    if (typeof obj === "boolean") {
      return <span className="json-bool">{String(obj)}</span>;
    }
    if (typeof obj === "number") {
      return <span className="json-number">{obj}</span>;
    }
    if (typeof obj === "string") {
      return <span className="json-string">"{obj}"</span>;
    }
    if (Array.isArray(obj)) {
      if (obj.length === 0) return <span className="json-bracket">[]</span>;
      return (
        <span>
          <span className="json-bracket">[</span>
          <div className="json-indent" style={{ paddingLeft: `${(depth + 1) * 16}px` }}>
            {obj.map((item, i) => (
              <span key={i}>
                {highlightJson(item, depth + 1)}
                {i < obj.length - 1 ? <span className="json-punctuation">,</span> : ""}
                {"\n"}
              </span>
            ))}
          </div>
          <span style={{ paddingLeft: `${depth * 16}px` }} className="json-bracket">]</span>
        </span>
      );
    }
    if (typeof obj === "object") {
      const keys = Object.keys(obj);
      if (keys.length === 0) return <span className="json-bracket">{'{}'}</span>;
      return (
        <span>
          <span className="json-bracket">{'{'}</span>
          <div className="json-indent" style={{ paddingLeft: `${(depth + 1) * 16}px` }}>
            {keys.map((key, i) => (
              <span key={key}>
                <span className="json-key">"{key}"</span>
                <span className="json-punctuation">: </span>
                {highlightJson(obj[key], depth + 1)}
                {i < keys.length - 1 ? <span className="json-punctuation">,</span> : ""}
                {"\n"}
              </span>
            ))}
          </div>
          <span style={{ paddingLeft: `${depth * 16}px` }} className="json-bracket">{'}'}</span>
        </span>
      );
    }
    return <span>{String(obj)}</span>;
  };

  const filteredEndpoints = ENDPOINTS.map((cat) => ({
    ...cat,
    endpoints: cat.endpoints.filter(
      (ep) =>
        ep.label.toLowerCase().includes(sidebarSearch.toLowerCase()) ||
        ep.path.toLowerCase().includes(sidebarSearch.toLowerCase())
    ),
  })).filter((cat) => cat.endpoints.length > 0);

  const statusColor = (status) => {
    if (status >= 200 && status < 300) return "#238636";
    if (status >= 300 && status < 400) return "#d29922";
    return "#f85149";
  };

  const renderSidebar = () => (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2 className="sidebar-title">
          <span className="sidebar-icon">{'\u{1F50D}'}</span> API Explorer
        </h2>
        <div className="sidebar-search-wrapper">
          <input
            type="text"
            className="sidebar-search"
            placeholder="Filter endpoints..."
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="sidebar-categories">
        {filteredEndpoints.map((cat) => (
          <div key={cat.category} className="sidebar-category">
            <button
              className={`category-toggle ${expandedCategory === cat.category ? "active" : ""}`}
              onClick={() => toggleCategory(cat.category)}
            >
              <span className="category-icon">{cat.icon}</span>
              <span className="category-name">{cat.category}</span>
              <span className={`category-arrow ${expandedCategory === cat.category ? "open" : ""}`}>
                {'\u25B6'}
              </span>
            </button>
            {expandedCategory === cat.category && (
              <div className="category-endpoints">
                {cat.endpoints.map((ep, idx) => (
                  <button
                    key={`${ep.path}-${idx}`}
                    className={`endpoint-item ${selectedEndpoint === ep ? "selected" : ""}`}
                    onClick={() => selectEndpoint(ep)}
                  >
                    <span className="method-badge method-get">GET</span>
                    <span className="endpoint-path">{ep.path}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderBuilder = () => (
    <div className="builder">
      {!selectedEndpoint ? (
        <div className="builder-empty">
          <div className="empty-icon">{'\u{1F50D}'}</div>
          <h3>Select an endpoint</h3>
          <p>Choose an API endpoint from the sidebar to get started.</p>
        </div>
      ) : (
        <>
          <div className="builder-header">
            <span className="method-badge method-get method-large">GET</span>
            <span className="builder-path">{selectedEndpoint.path}</span>
          </div>
          <p className="builder-label">{selectedEndpoint.label}</p>

          {selectedEndpoint.params.length > 0 && (
            <div className="builder-section">
              <h4 className="section-title">Path Parameters</h4>
              {selectedEndpoint.params.map((p) => (
                <div key={p} className="param-row">
                  <label className={`param-label ${validationErrors[p] ? "error" : ""}`}>
                    <code>{'{'}{p}{'}'}</code>
                  </label>
                  <input
                    type="text"
                    className={`param-input ${validationErrors[p] ? "error" : ""}`}
                    placeholder={`Enter ${p}...`}
                    value={paramValues[p] || ""}
                    onChange={(e) => handleParamChange(p, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}

          {selectedEndpoint.query.length > 0 && (
            <div className="builder-section">
              <h4 className="section-title">Query Parameters</h4>
              {selectedEndpoint.query.map((q) => {
                const isRequired = (selectedEndpoint.requiredQuery || []).includes(q);
                return (
                  <div key={q} className="param-row">
                    <label className={`param-label ${validationErrors[q] ? "error" : ""}`}>
                      <code>{q}</code>
                      {isRequired && <span className="required-star"> *</span>}
                    </label>
                    <input
                      type="text"
                      className={`param-input ${validationErrors[q] ? "error" : ""}`}
                      placeholder={QUERY_PARAM_DESCRIPTIONS[q] || `Enter ${q}...`}
                      value={queryValues[q] || ""}
                      onChange={(e) => handleQueryChange(q, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          <div className="builder-section">
            <h4 className="section-title">Authentication</h4>
            <div className="param-row">
              <label className="param-label">
                <code>Token</code>
              </label>
              <input
                type="password"
                className="param-input"
                placeholder="Bearer token (optional, stored locally)"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
            <p className="token-hint">Rate limit: {token ? "5,000/hr" : "60/hr (unauthenticated)"}</p>
          </div>

          <div className="builder-url-preview">
            <span className="url-label">Request URL:</span>
            <code className="url-value">{buildUrl()}</code>
          </div>

          <button className="send-btn" onClick={sendRequest} disabled={loading}>
            {loading ? (
              <>
                <span className="btn-spinner" /> SENDING...
              </>
            ) : (
              <>
                <span className="btn-icon">{'\u27A1'}</span> Send Request
              </>
            )}
          </button>

          {error && (
            <div className="builder-error">
              <span className="error-dot">!</span> {error}
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderPreview = () => {
    if (!response || typeof response.body !== "object" || response.body === null) {
      return (
        <div className="preview-empty">
          <p>Preview not available for this response type.</p>
        </div>
      );
    }

    const data = response.body;

    const renderField = (label, value) => (
      <div className="preview-field">
        <span className="preview-field-label">{label}</span>
        <span className="preview-field-value">{value || <span className="preview-na">N/A</span>}</span>
      </div>
    );

    const renderList = (items, labelKey, valueKey) => {
      if (!Array.isArray(items) || items.length === 0) {
        return <p className="preview-na">No items</p>;
      }
      return (
        <div className="preview-list">
          {items.slice(0, 20).map((item, i) => (
            <div key={i} className="preview-list-item">
              <span className="preview-list-index">#{i + 1}</span>
              <span>{labelKey ? item[labelKey] || item.name || item.login || item.id : item.name || item.login || item.id}</span>
            </div>
          ))}
          {items.length > 20 && <p className="preview-more">...and {items.length - 20} more</p>}
        </div>
      );
    };

    // User profile preview
    if (data.login && data.avatar_url) {
      return (
        <div className="preview-card">
          <div className="preview-user-header">
            <img src={data.avatar_url} alt="" className="preview-avatar" />
            <div>
              <h3 className="preview-name">{data.name || data.login}</h3>
              <a href={data.html_url} target="_blank" rel="noopener noreferrer" className="preview-link">@{data.login}</a>
              {data.bio && <p className="preview-bio">{data.bio}</p>}
            </div>
          </div>
          <div className="preview-stats">
            <div className="preview-stat"><span className="preview-stat-value">{data.public_repos}</span><span>Repos</span></div>
            <div className="preview-stat"><span className="preview-stat-value">{data.followers}</span><span>Followers</span></div>
            <div className="preview-stat"><span className="preview-stat-value">{data.following}</span><span>Following</span></div>
          </div>
          {data.location && renderField("Location", data.location)}
          {data.company && renderField("Company", data.company)}
          {data.blog && renderField("Website", data.blog)}
          {data.email && renderField("Email", data.email)}
          {data.twitter_username && renderField("Twitter", `@${data.twitter_username}`)}
          {data.created_at && renderField("Joined", new Date(data.created_at).toLocaleDateString())}
        </div>
      );
    }

    // Repository preview
    if (data.full_name && (data.owner || data.html_url)) {
      return (
        <div className="preview-card">
          <h3 className="preview-name">{data.full_name}</h3>
          {data.description && <p className="preview-bio">{data.description}</p>}
          <div className="preview-stats">
            <div className="preview-stat"><span className="preview-stat-value">{data.stargazers_count}</span><span>Stars</span></div>
            <div className="preview-stat"><span className="preview-stat-value">{data.forks_count}</span><span>Forks</span></div>
            <div className="preview-stat"><span className="preview-stat-value">{data.open_issues_count}</span><span>Issues</span></div>
          </div>
          {data.language && renderField("Language", data.language)}
          {data.license && renderField("License", data.license.spdx_id || data.license.name)}
          {data.visibility && renderField("Visibility", data.visibility)}
          {data.created_at && renderField("Created", new Date(data.created_at).toLocaleDateString())}
          {data.updated_at && renderField("Updated", new Date(data.updated_at).toLocaleDateString())}
          <a href={data.html_url} target="_blank" rel="noopener noreferrer" className="preview-action-btn">View on GitHub</a>
        </div>
      );
    }

    // Organization preview
    if (data.login && !data.avatar_url && data.description !== undefined) {
      return (
        <div className="preview-card">
          <h3 className="preview-name">{data.name || data.login}</h3>
          {data.description && <p className="preview-bio">{data.description}</p>}
          {data.location && renderField("Location", data.location)}
          {data.blog && renderField("Website", data.blog)}
          {data.email && renderField("Email", data.email)}
          {data.created_at && renderField("Created", new Date(data.created_at).toLocaleDateString())}
        </div>
      );
    }

    // Issue / PR preview
    if (data.title && data.number !== undefined) {
      return (
        <div className="preview-card">
          <div className="preview-issue-header">
            <span className={`preview-issue-state ${data.state}`}>{data.state}</span>
            <h3 className="preview-name">{data.title}</h3>
          </div>
          <span className="preview-issue-number">#{data.number}</span>
          {data.body && <p className="preview-bio preview-truncate">{data.body}</p>}
          {data.user && renderField("Author", data.user.login)}
          {data.labels && data.labels.length > 0 && (
            <div className="preview-field">
              <span className="preview-field-label">Labels</span>
              <div className="preview-labels">
                {data.labels.map((l, i) => (
                  <span key={i} className="preview-label-tag" style={{ borderColor: `#${l.color}` }}>{l.name}</span>
                ))}
              </div>
            </div>
          )}
          {data.created_at && renderField("Created", new Date(data.created_at).toLocaleDateString())}
          {data.comments !== undefined && renderField("Comments", String(data.comments))}
          <a href={data.html_url} target="_blank" rel="noopener noreferrer" className="preview-action-btn">View on GitHub</a>
        </div>
      );
    }

    // Commit preview
    if (data.sha && data.commit) {
      return (
        <div className="preview-card">
          <h3 className="preview-name">{data.commit.message?.split("\n")[0]}</h3>
          <span className="preview-sha">{data.sha.substring(0, 7)}</span>
          {data.commit.author && renderField("Author", data.commit.author.name)}
          {data.commit.author?.date && renderField("Date", new Date(data.commit.author.date).toLocaleDateString())}
          {data.files && renderField("Files changed", String(data.files.length))}
          {data.stats && (
            <div className="preview-stats">
              <div className="preview-stat"><span className="preview-stat-value">{data.stats.additions}</span><span>Added</span></div>
              <div className="preview-stat"><span className="preview-stat-value">{data.stats.deletions}</span><span>Deleted</span></div>
              <div className="preview-stat"><span className="preview-stat-value">{data.stats.total}</span><span>Total</span></div>
            </div>
          )}
          <a href={data.html_url} target="_blank" rel="noopener noreferrer" className="preview-action-btn">View on GitHub</a>
        </div>
      );
    }

    // Search results preview
    if (data.items && Array.isArray(data.items)) {
      return (
        <div className="preview-card">
          <h3 className="preview-name">Search Results</h3>
          <p className="preview-bio">Total: {data.total_count} results</p>
          {renderList(data.items, "full_name")}
        </div>
      );
    }

    // Array of items preview
    if (Array.isArray(data)) {
      return (
        <div className="preview-card">
          <h3 className="preview-name">Results ({data.length})</h3>
          {renderList(data, "full_name")}
        </div>
      );
    }

    // Generic object preview
    const keys = Object.keys(data);
    if (keys.length > 0 && keys.length <= 20) {
      return (
        <div className="preview-card">
          <h3 className="preview-name">Response Data</h3>
          {keys.map((key) => renderField(key, typeof data[key] === "object" ? JSON.stringify(data[key]).substring(0, 80) : String(data[key])))}
        </div>
      );
    }

    return (
      <div className="preview-empty">
        <p>Preview not available for this response structure.</p>
      </div>
    );
  };

  const renderResponse = () => (
    <div className="response" ref={responseRef}>
      {!response && !loading ? (
        <div className="response-empty">
          <div className="empty-icon">{'\u{1F4CB}'}</div>
          <h3>No response yet</h3>
          <p>Send a request to see the response here.</p>
        </div>
      ) : loading ? (
        <div className="response-loading">
          <div className="response-spinner" />
          <p>Fetching...</p>
        </div>
      ) : (
        <>
          <div className="response-header">
            <div className="response-meta">
              <span
                className="response-status"
                style={{ background: statusColor(response.status) }}
              >
                {response.status}
              </span>
              {responseTime !== null && (
                <span className="response-time">{responseTime}ms</span>
              )}
              {rateLimit && (
                <span className="rate-limit-badge">
                  {'\u{1F4CA}'} {rateLimit.remaining}/{rateLimit.limit}
                </span>
              )}
            </div>
            <button className="copy-btn" onClick={copyJson}>
              {'\u{1F4CB}'} Copy JSON
            </button>
          </div>
          <div className="response-tabs">
            <button
              className={`response-tab ${responseTab === "response" ? "active" : ""}`}
              onClick={() => setResponseTab("response")}
            >
              {'\u{1F4CB}'} Response
            </button>
            <button
              className={`response-tab ${responseTab === "preview" ? "active" : ""}`}
              onClick={() => setResponseTab("preview")}
            >
              {'\u{1F441}\uFE0F'} Preview
            </button>
          </div>
          <div className="response-body">
            {responseTab === "response" ? (
              <pre className="json-output">
                {typeof response.body === "object"
                  ? highlightJson(response.body)
                  : response.body}
              </pre>
            ) : (
              renderPreview()
            )}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="api-explorer">
      {/* Mobile tabs */}
      <div className="mobile-tabs">
        <button
          className={`mobile-tab ${activeMobileTab === "endpoints" ? "active" : ""}`}
          onClick={() => setActiveMobileTab("endpoints")}
        >
          {'\u{1F4CB}'} Endpoints
        </button>
        <button
          className={`mobile-tab ${activeMobileTab === "builder" ? "active" : ""}`}
          onClick={() => setActiveMobileTab("builder")}
        >
          {'\u{2699}\uFE0F'} Builder
        </button>
        <button
          className={`mobile-tab ${activeMobileTab === "response" ? "active" : ""}`}
          onClick={() => setActiveMobileTab("response")}
        >
          {'\u{1F4AC}'} Response
        </button>
      </div>

      <div className="panels">
        <div className={`panel panel-sidebar ${activeMobileTab === "endpoints" ? "mobile-visible" : ""}`}>
          {renderSidebar()}
        </div>
        <div className={`panel panel-builder ${activeMobileTab === "builder" ? "mobile-visible" : ""}`}>
          {renderBuilder()}
        </div>
        <div className={`panel panel-response ${activeMobileTab === "response" ? "mobile-visible" : ""}`}>
          {renderResponse()}
        </div>
      </div>
    </div>
  );
}