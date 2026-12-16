export default {
  extends: ['stylelint-config-standard'],
  // Start with warnings so existing CSS can be reviewed and cleaned up incrementally.
  defaultSeverity: 'warning',
  rules: {
    // CSS Modules use these pseudo-classes to control local/global selector scope.
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global', 'local', 'export'],
      },
    ],
    // Existing CSS Modules use camelCase class names; keep that project convention.
    'selector-class-pattern': null,
  },
};
