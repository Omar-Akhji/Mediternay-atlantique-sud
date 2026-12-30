// eslint.config.mjs
import css from "@eslint/css";
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";
import { configs as astroConfigs } from "eslint-plugin-astro";
import baselineJs from "eslint-plugin-baseline-js";
import nounsanitized from "eslint-plugin-no-unsanitized";
import oxlint from "eslint-plugin-oxlint";
import perfectionist from "eslint-plugin-perfectionist";
import { configs as regexpConfigs } from "eslint-plugin-regexp";
import securityPlugin from "eslint-plugin-security";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import eslintPluginVue from "eslint-plugin-vue";
import pluginVueA11y from "eslint-plugin-vuejs-accessibility";
import globals from "globals";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";

const CODE_FILES = ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx,astro,vue}"];

export default defineConfig(
  // ─── 1. Global Ignores (Must be first) ────────────────────────────────────
  {
    ignores: [
      "dist/**",
      ".astro/**",
      ".vercel/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      ".eslintcache",
      ".stylelintcache",
      "public/**",
      "scratch/**",
      ".vscode/**",
      ".gemini/**",
      ".kiro/**",
      ".agent/**",
      ".agents/**",
      ".claude/**",
      ".github/**",
      ".stacki/**",
      "*.md",
      "*.json",
      "*.code-snippets",
      "*.lock",
      "tsconfig.tsbuildinfo",
    ],
  },

  // ─── 2. Base JS & Type-Aware Strict TypeScript ────────────────────────────
  {
    files: CODE_FILES,
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      eslintPluginUnicorn.configs.recommended,
      regexpConfigs["flat/recommended"],
      securityPlugin.configs.recommended,
      nounsanitized.configs.recommended,
    ],
  },

  // ─── 3. Astro, Vue & Accessibility Presets ────────────────────────────────
  {
    files: ["**/*.astro", "**/*.astro/*.js", "**/*.astro/*.ts"],
    extends: [...astroConfigs["flat/recommended"], ...astroConfigs["flat/jsx-a11y-strict"]],
  },
  {
    files: ["**/*.vue"],
    extends: [
      ...eslintPluginVue.configs["flat/recommended"],
      ...pluginVueA11y.configs["flat/recommended"],
    ],
  },

  // ─── 4. Linter Options ────────────────────────────────────────────────────
  { linterOptions: { reportUnusedDisableDirectives: "error" } },

  // ─── 5. Global Language Options & Shared Strict Rules ─────────────────────
  {
    files: CODE_FILES,
    languageOptions: {
      globals: { ...globals.browser, ...globals.node, ...globals.es2025 },
      parserOptions: {
        projectService: { allowDefaultProject: ["*.config.js"], defaultProject: "tsconfig.json" },
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: [".astro", ".vue"],
      },
    },
    plugins: { perfectionist },
    rules: {
      // ── TypeScript Strict Refinements ──
      "@typescript-eslint/array-type": ["error", { default: "array" }],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/consistent-type-exports": [
        "error",
        { fixMixedExportsWithInlineTypeSpecifier: true },
      ],
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      "@typescript-eslint/return-await": ["error", "in-try-catch"],
      "@typescript-eslint/promise-function-async": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { allowDefaultCaseForExhaustiveSwitch: false, requireDefaultForNonUnion: true },
      ],
      "@typescript-eslint/method-signature-style": ["error", "property"],
      "@typescript-eslint/prefer-readonly": "error",
      "@typescript-eslint/no-useless-empty-export": "error",
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "as", objectLiteralTypeAssertions: "never" },
      ],
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNumber: true, allowBoolean: true },
      ],
      "@typescript-eslint/no-confusing-void-expression": [
        "error",
        { ignoreArrowShorthand: true, ignoreVoidOperator: true },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSEnumDeclaration",
          message:
            "Do not use TypeScript enums. Use `as const` objects or union literal types instead.",
        },
      ],

      // ── Perfectionist (Interfaces & Object Types only; Prettier sorts imports) ──
      "perfectionist/sort-imports": "off",
      "perfectionist/sort-interfaces": ["warn", { type: "natural", order: "asc" }],

      // ── General JavaScript Strict Standards ──
      "no-console": ["error", { allow: ["warn", "error"] }],
      "prefer-const": "error",
      "no-var": "error",
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-implicit-coercion": "error",
      "no-return-assign": "error",
      "no-unused-expressions": ["error", { allowShortCircuit: true, allowTernary: true }],
      "no-void": ["error", { allowAsStatement: true }],
      "prefer-template": "error",
      "prefer-arrow-callback": "error",
      "prefer-rest-params": "error",
      "prefer-spread": "error",
      "object-shorthand": ["error", "always"],
      "no-eval": "error",
      "no-lone-blocks": "error",
      "no-lonely-if": "error",
      "no-multi-assign": "error",
      "no-self-compare": "error",
      "no-sequences": "error",
      "no-unneeded-ternary": "error",
      "no-useless-concat": "error",
      "no-useless-return": "error",
      "no-useless-rename": "error",
      radix: "error",
      yoda: "error",
      "default-case-last": "error",
      "no-else-return": ["error", { allowElseIf: false }],

      // ── Security & Sanitization ──
      "security/detect-object-injection": "off",
      "security/detect-non-literal-regexp": "error",
      "security/detect-unsafe-regex": "error",
      "security/detect-buffer-noassert": "error",
      "security/detect-child-process": "error",
      "security/detect-disable-mustache-escape": "error",
      "security/detect-eval-with-expression": "error",
      "security/detect-no-csrf-before-method-override": "error",
      "security/detect-possible-timing-attacks": "error",
      "security/detect-pseudoRandomBytes": "error",
      "no-unsanitized/method": "error",
      "no-unsanitized/property": "error",

      // ── Unicorn Strict Tuning ──
      "unicorn/prefer-at": "error",
      "unicorn/prefer-string-slice": "error",
      "unicorn/prefer-math-trunc": "error",
      "unicorn/prefer-logical-operator-over-ternary": "error",
      "unicorn/no-empty-file": "error",
      "unicorn/prefer-ternary": "error",
      "unicorn/text-encoding-identifier-case": "error",
      "unicorn/prefer-node-protocol": "error",
      "unicorn/prefer-modern-dom-apis": "error",
      "unicorn/prefer-modern-math-apis": "error",
      "unicorn/prefer-array-find": "error",
      "unicorn/prefer-array-flat-map": "error",
      "unicorn/prefer-includes": "error",
      "unicorn/prefer-date-now": "error",
      "unicorn/no-useless-spread": "error",
      "unicorn/no-useless-undefined": "error",
      "unicorn/prefer-string-starts-ends-with": "error",
      "unicorn/prefer-regexp-test": "error",
      "unicorn/prevent-abbreviations": "off",
      "unicorn/filename-case": "off",
      "unicorn/no-null": "off",
      "unicorn/prefer-spread": "off",
      "unicorn/name-replacements": "off",
      "unicorn/no-array-reduce": "off",
      "unicorn/consistent-boolean-name": "off",
      "unicorn/no-top-level-side-effects": "off",
      "unicorn/no-top-level-assignment-in-function": "off",
      "unicorn/single-line-block-comment-style": "off",
      "unicorn/no-unnecessary-global-this": "off",
      "unicorn/no-computed-property-existence-check": "off",
      "unicorn/no-nested-ternary": "off",
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
      "unicorn/prefer-early-return": "off",
      "unicorn/prefer-single-call": "off",
      "unicorn/no-declarations-before-early-exit": "off",
      "unicorn/consistent-class-member-order": "off",
    },
  },

  // ─── 6. Astro Component Overrides & Strict Astro Rules ────────────────────
  {
    files: ["**/*.astro"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        projectService: false,
        extraFileExtensions: [".astro"],
      },
    },
    rules: {
      "no-undef": "off",
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "perfectionist/sort-interfaces": "off",
      "unicorn/no-null": "off",
      "unicorn/prefer-module": "off",
      "unicorn/relative-url-style": "off",

      // Strict Astro rules scoped specifically to .astro files
      "astro/jsx-a11y/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],
      "astro/no-set-html-directive": "error",
      "astro/no-unused-css-selector": "warn",
      "astro/prefer-class-list-directive": "warn",
      "astro/prefer-object-class-list": "warn",
      "astro/prefer-split-class-list": "warn",
      "astro/sort-attributes": "warn",
      "astro/no-unsafe-inline-scripts": ["error", { allowModuleScripts: true }],
      "astro/no-exports-from-components": "error",
      "astro/no-prerender-export-outside-pages": "error",
      "astro/no-set-text-directive": "error",
      "astro/missing-client-only-directive-value": "error",
      "astro/no-conflict-set-directives": "error",
      "astro/no-unused-define-vars-in-style": "error",
      "astro/no-deprecated-astro-canonicalurl": "error",
      "astro/no-deprecated-astro-fetchcontent": "error",
      "astro/no-deprecated-astro-resolve": "error",
      "astro/no-deprecated-getentrybyslug": "error",
    },
  },

  // ─── 7. Virtual Client-Side <script> Blocks Extracted from .astro Files ───
  {
    files: ["**/*.astro/*.js", "**/*.astro/*.ts"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { parserOptions: { projectService: false } },
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },
  { files: ["**/*.astro/*.ts"], rules: { "no-undef": "off" } },

  // ─── 8. Vue Flat Config & Strict Rules ────────────────────────────────────
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser, extraFileExtensions: [".vue"] },
    },
    rules: {
      "no-undef": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "vue/multi-word-component-names": "off",
      "vue/require-default-prop": "off",
      "vue/no-v-html": "error",
      "vue/component-api-style": ["error", ["script-setup"]],
      "vue/block-order": ["error", { order: ["script", "template", "style"] }],
      "vue/custom-event-name-casing": ["error", "camelCase"],
      "vue/define-macros-order": [
        "error",
        { order: ["defineOptions", "defineProps", "defineEmits", "defineSlots"] },
      ],
      "vue/no-empty-component-block": "error",
      "vue/no-multiple-objects-in-class": "error",
      "vue/no-root-v-if": "error",
      "vue/no-useless-mustaches": "error",
      "vue/no-useless-v-bind": "error",
      "vue/prefer-define-options": "error",
      "vue/prefer-true-attribute-shorthand": "error",
      "vue/prefer-separate-static-class": "error",
      "vue/no-ref-as-operand": "error",
      "vue/no-duplicate-attr-inheritance": "error",
      "vue/no-required-prop-with-default": "error",
      "vuejs-accessibility/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],
      "vuejs-accessibility/label-has-for": [
        "error",
        { required: { some: ["nesting", "id"] }, allowChildren: false },
      ],
    },
  },
  {
    files: ["src/styles/animations.css", "src/styles/nav.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { tolerant: true },
    rules: { "css/use-layers": "error" },
  },

  // ─── 9. Scoped Project Overrides ──────────────────────────────────────────
  { files: ["src/pages/**/*.astro"], rules: { "astro/no-exports-from-components": "off" } },
  {
    files: [
      "src/components/Button.astro",
      "src/components/form/Fieldset.astro",
      "src/components/form/Form.astro",
      "src/components/global/NavLink.astro",
      "src/components/interactive/Accordion.astro",
      "src/components/interactive/AccordionItem.astro",
      "src/components/interactive/Dropdown.astro",
      "src/components/interactive/Marquee.astro",
      "src/components/interactive/Modal.astro",
      "src/components/interactive/Slider.astro",
      "src/components/interactive/TabLink.astro",
      "src/components/interactive/Tabs.astro",
      "src/components/item/Card.astro",
      "src/components/typography/Eyebrow.astro",
      "src/components/typography/Heading.astro",
      "src/components/typography/Paragraph.astro",
      "src/components/typography/RichText.astro",
      "src/components/wrapper/ButtonWrapper.astro",
      "src/components/wrapper/ContentWrapper.astro",
      "src/components/wrapper/Grid.astro",
      "src/components/wrapper/Section.astro",
    ],
    rules: { "astro/no-set-html-directive": "off" },
  },
  {
    files: [
      "src/components/content/GatewayCard.astro",
      "src/components/content/GoldenSpiralShowcase.astro",
      "src/components/content/MoroccoRouteMap.astro",
      "src/components/content/TestimonialsMarquee.astro",
      "src/components/form/Form.astro",
      "src/components/form/Range.astro",
      "src/components/global/Footer.astro",
      "src/components/global/Nav.astro",
      "src/components/global/ScrollProgressBar.astro",
      "src/components/interactive/Accordion.astro",
      "src/components/interactive/Dropdown.astro",
      "src/components/interactive/Marquee.astro",
      "src/components/interactive/Modal.astro",
      "src/components/interactive/Slider.astro",
      "src/components/interactive/Tabs.astro",
    ],
    rules: { "astro/no-unsafe-inline-scripts": "off" },
  },
  {
    files: ["src/content.config.ts", "*.config.ts", "*.config.mjs"],
    rules: {
      "no-undef": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "no-unsanitized/method": "off",
      "unicorn/no-await-expression-member": "off",
    },
  },
  { files: ["src/content.config.ts"], rules: { "unicorn/max-nested-calls": "off" } },

  // ─── 10. Disable Type-Checked Rules on Plain JS Config Files ──────────────
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { parserOptions: { projectService: false } },
    rules: { "@typescript-eslint/explicit-module-boundary-types": "off" },
  },

  // ─── 11. Client Baseline Enforcement & CSS Linting ────────────────────────
  {
    files: ["src/scripts/**/*.ts", "src/**/*.vue"],
    plugins: { "baseline-js": baselineJs },
    rules: {
      "baseline-js/use-baseline": [
        "error",
        {
          available: "newly",
          ignoreFeatures: ["autonomous-custom-elements"],
          includeJsBuiltins: { preset: "type-aware" },
          includeWebApis: { preset: "type-aware" },
        },
      ],
    },
  },
  {
    files: ["src/styles/**/*.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { tolerant: true },
    rules: {
      "css/no-duplicate-imports": "error",
      "css/no-duplicate-keyframe-selectors": "error",
      "css/no-empty-blocks": "error",
      "css/no-important": "error",
      "css/prefer-logical-properties": "error",
      "css/use-baseline": [
        "warn",
        {
          allowAtRules: ["starting-style", "view-transition"],
          allowFunctions: ["anchor", "anchor-size"],
          allowProperties: [
            "accent-color",
            "anchor-name",
            "anchor-scope",
            "animation-range",
            "interpolate-size",
            "view-timeline",
            "view-timeline-inset",
            "view-transition-name",
          ],
          allowPropertyValues: { "text-wrap": ["balance", "pretty"] },
          allowSelectors: [
            "picker",
            "selection",
            "view-transition-group",
            "view-transition-new",
            "view-transition-old",
          ],
          available: "newly",
        },
      ],
    },
  },
  {
    files: ["src/styles/animations.css", "src/styles/nav.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { tolerant: true },
    rules: { "css/use-layers": "error" },
  },

  // ─── 12. Oxlint Fusion — Disable ESLint rules already enforced by Oxlint ──
  ...oxlint.buildFromOxlintConfigFile(".oxlintrc.json"),

  // ─── 13. Prettier — MUST be last ──────────────────────────────────────────
  { ...eslintConfigPrettier, files: CODE_FILES },
);
