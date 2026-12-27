module.exports = {
  branches: ['master'],
  plugins: [
    ['@semantic-release/commit-analyzer', {
      releaseRules: [
        { type: 'chore', release: 'patch' },
      ],
    }],
    '@semantic-release/release-notes-generator',
  ],
};
