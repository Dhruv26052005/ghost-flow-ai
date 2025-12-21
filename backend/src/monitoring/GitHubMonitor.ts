/**
 * GitHub Monitor Service
 * Monitors GitHub repository for changes and issues
 */

import { Octokit } from '@octokit/rest';

export interface GitHubConfig {
  owner: string;
  repo: string;
  token: string;
  branch?: string;
}

export interface CommitInfo {
  sha: string;
  message: string;
  author: string;
  timestamp: string;
  url: string;
}

export interface IssueInfo {
  number: number;
  title: string;
  state: string;
  labels: string[];
  createdAt: string;
}

export class GitHubMonitor {
  private octokit: Octokit;
  private config: GitHubConfig;
  private lastCheckedCommit: string | null = null;

  constructor(config: GitHubConfig) {
    this.config = config;
    this.octokit = new Octokit({
      auth: config.token,
    });
  }

  /**
   * Get latest commits from the repository
   */
  async getLatestCommits(count: number = 10): Promise<CommitInfo[]> {
    try {
      const { data } = await this.octokit.repos.listCommits({
        owner: this.config.owner,
        repo: this.config.repo,
        sha: this.config.branch || 'main',
        per_page: count,
      });

      return data.map(commit => ({
        sha: commit.sha,
        message: commit.commit.message,
        author: commit.commit.author?.name || 'Unknown',
        timestamp: commit.commit.author?.date || new Date().toISOString(),
        url: commit.html_url,
      }));
    } catch (error: any) {
      console.error('[GitHub Monitor] Error fetching commits:', error.message);
      throw error;
    }
  }

  /**
   * Check for new commits since last check
   */
  async checkForNewCommits(): Promise<CommitInfo[]> {
    const commits = await this.getLatestCommits(5);
    
    if (!this.lastCheckedCommit) {
      // First check, just set the marker
      if (commits.length > 0) {
        this.lastCheckedCommit = commits[0].sha;
      }
      return [];
    }

    const newCommits: CommitInfo[] = [];
    for (const commit of commits) {
      if (commit.sha === this.lastCheckedCommit) {
        break;
      }
      newCommits.push(commit);
    }

    if (newCommits.length > 0) {
      this.lastCheckedCommit = newCommits[0].sha;
    }

    return newCommits;
  }

  /**
   * Get open issues with specific labels
   */
  async getIssues(labels: string[] = ['bug', 'critical']): Promise<IssueInfo[]> {
    try {
      const { data } = await this.octokit.issues.listForRepo({
        owner: this.config.owner,
        repo: this.config.repo,
        state: 'open',
        labels: labels.join(','),
        per_page: 20,
      });

      return data.map(issue => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        labels: issue.labels.map(label => 
          typeof label === 'string' ? label : label.name || ''
        ),
        createdAt: issue.created_at,
      }));
    } catch (error: any) {
      console.error('[GitHub Monitor] Error fetching issues:', error.message);
      throw error;
    }
  }

  /**
   * Create an issue for detected problems
   */
  async createIssue(title: string, body: string, labels: string[] = []): Promise<number> {
    try {
      const { data } = await this.octokit.issues.create({
        owner: this.config.owner,
        repo: this.config.repo,
        title,
        body,
        labels,
      });

      console.log(`[GitHub Monitor] Created issue #${data.number}: ${title}`);
      return data.number;
    } catch (error: any) {
      console.error('[GitHub Monitor] Error creating issue:', error.message);
      throw error;
    }
  }

  /**
   * Get repository statistics
   */
  async getRepoStats() {
    try {
      const { data } = await this.octokit.repos.get({
        owner: this.config.owner,
        repo: this.config.repo,
      });

      return {
        name: data.name,
        fullName: data.full_name,
        stars: data.stargazers_count,
        openIssues: data.open_issues_count,
        lastPush: data.pushed_at,
        defaultBranch: data.default_branch,
      };
    } catch (error: any) {
      console.error('[GitHub Monitor] Error fetching repo stats:', error.message);
      throw error;
    }
  }

  /**
   * Check if repository is accessible
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getRepoStats();
      return true;
    } catch (error) {
      return false;
    }
  }
}
