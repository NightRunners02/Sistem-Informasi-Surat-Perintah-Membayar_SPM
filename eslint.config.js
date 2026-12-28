import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'laporan-pkn/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
