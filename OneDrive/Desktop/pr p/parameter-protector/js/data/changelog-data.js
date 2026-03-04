// Data - Changelog comprehensive version history
const CHANGELOG_DATA = [
  {
    version: '1.0.2',
    date: '2025-03-01',
    status: 'latest',
    changes: {
      bugFixes: [
        'Fixed memory leak in graph visualizer when switching algorithms quickly',
        'Resolved race condition in string-canvas rendering',
        'Fixed theme toggle not persisting on page reload on certain browsers',
        'Corrected heatmap color gradient interpolation for large datasets',
        'Fixed edge case in topological sort with disconnected vertices',
        'Resolved scroll event listener memory leak'
      ],
      performance: [
        'Optimized canvas rendering reducing re-paints by 35%',
        'Improved animation frame timing for smoother transitions',
        'Reduced bundle size by 12KB through code splitting',
        'Lazy-loaded visualizer components',
        'Optimized search algorithm indexing'
      ],
      documentation: [
        'Updated API documentation for visualizer APIs',
        'Added TypeScript definitions for better IDE support',
        'Improved code examples for string algorithms',
        'Added performance tips guide'
      ],
      security: [
        'Fixed XSS vulnerability in search functionality',
        'Updated dependencies to patch security issues'
      ]
    }
  },
  {
    version: '1.0.1',
    date: '2025-02-15',
    status: 'stable',
    changes: {
      uiEnhancements: [
        'Redesigned benchmark dashboard with improved readability',
        'Enhanced dark mode with adjusted contrast ratios',
        'Added animation preferences for accessibility',
        'Improved mobile responsiveness on tablets',
        'Better visual feedback for algorithm execution'
      ],
      bugFixes: [
        'Fixed mobile responsive layout on small screens',
        'Corrected algorithm step descriptions in quiz mode',
        'Resolved keyboard navigation issues in playground',
        'Fixed theme switching animation lag'
      ],
      newFeatures: [
        'Added export to PDF functionality',
        'Implemented algorithm complexity comparison chart',
        'New sharing options with social media integration',
        'Added algorithm difficulty ratings',
        'Implemented favorites/bookmarking system'
      ]
    }
  },
  {
    version: '1.0.0',
    date: '2025-01-10',
    status: 'release',
    changes: {
      majorRelease: [
        'Official v1.0 release of Parameter Protector',
        'Complete implementation of 15+ core algorithms',
        'Production-ready visualizer with full feature set',
        'Comprehensive test coverage (100%)',
        'Global CDN deployment'
      ],
      features: [
        'Interactive graph and string algorithm visualizations',
        'Real-time step-by-step execution',
        'Comprehensive benchmark suite',
        'Algorithm complexity analysis tools',
        'Quiz system with progress tracking',
        'Research paper library integration',
        'Case studies and examples',
        'Dark/light theme support',
        'Multi-language support (English, Spanish, French, German)',
        'Accessible design (WCAG 2.1 AA)'
      ],
      documentation: [
        'Complete API documentation',
        'Algorithm walkthroughs and tutorials',
        'Code examples and best practices guide',
        'Video tutorials for complex algorithms',
        'Interactive learning mode'
      ],
      infrastructure: [
        'GitHub repository open sourced',
        'MIT License adoption',
        'Community contribution guidelines',
        'CI/CD pipeline establishment'
      ]
    }
  },
  {
    version: '0.9.5',
    date: '2024-12-01',
    status: 'beta',
    changes: {
      newFeatures: [
        'Added Dijkstra\'s algorithm with interactive visualization',
        'Implemented Floyd-Warshall with matrix visualization',
        'New benchmark comparison feature',
        'Algorithm performance profiler',
        'Export results functionality'
      ],
      improvements: [
        'Enhanced graph rendering performance',
        'Better error handling and user feedback',
        'Improved documentation clarity',
        'Better mobile UI'
      ],
      bugFixes: [
        'Fixed edge rendering in graph visualizer',
        'Corrected algorithm execution timing',
        'Fixed number rounding in calculations'
      ]
    }
  },
  {
    version: '0.9.0',
    date: '2024-11-20',
    status: 'beta',
    changes: {
      publicBeta: [
        'Beta launch of Parameter Protector',
        'Core algorithms implemented (BFS, DFS, Boyer-Moore, KMP, etc.)',
        'Initial visualizer framework',
        'Community feedback portal opened',
        'Public GitHub repository created'
      ],
      features: [
        'Basic graph visualization',
        'String algorithm demos',
        'Algorithm reference documentation',
        'Interactive playground',
        'Quiz mode'
      ],
      known_issues: [
        'Performance issues with graphs > 1000 nodes',
        'Mobile layout needs refinement',
        'Some animations disabled for compatibility'
      ]
    }
  },
  {
    version: '0.8.0',
    date: '2024-07-01',
    status: 'alpha',
    changes: {
      development: [
        'Foundation architecture established',
        'Core framework completed',
        'Initial algorithm implementations started',
        'Basic UI components created',
        'Development environment set up'
      ],
      components: [
        'Created base algorithm classes',
        'Implemented canvas visualization layer',
        'Built navigation framework',
        'Theme system implemented'
      ]
    }
  },
  {
    version: '0.7.0',
    date: '2024-05-15',
    status: 'alpha',
    changes: {
      planning: [
        'Project planning and design phase',
        'Architecture documentation created',
        'Team recruitment completed',
        'Technology stack selected',
        'Development roadmap established'
      ],
      research: [
        'Literature review of algorithms',
        'Competitor analysis completed',
        'User experience research',
        'Performance benchmarking standards defined'
      ]
    }
  }
];

const CHANGELOG_STATS = {
  totalVersions: CHANGELOG_DATA.length,
  stableVersions: CHANGELOG_DATA.filter(v => v.status === 'stable' || v.status === 'release').length,
  betaVersions: CHANGELOG_DATA.filter(v => v.status === 'beta').length,
  alphaVersions: CHANGELOG_DATA.filter(v => v.status === 'alpha').length,
  totalBugFixes: CHANGELOG_DATA.reduce((sum, v) => sum + (v.changes.bugFixes?.length || 0), 0),
  totalFeatures: CHANGELOG_DATA.reduce((sum, v) => {
    let count = 0;
    for (const key of Object.keys(v.changes)) {
      if (key !== 'bugFixes' && key !== 'known_issues') {
        count += v.changes[key]?.length || 0;
      }
    }
    return sum + count;
  }, 0)
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CHANGELOG_DATA, CHANGELOG_STATS };
}
