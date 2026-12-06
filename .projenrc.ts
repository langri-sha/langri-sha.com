import * as path from 'node:path'
import { fileURLToPath } from 'node:url'

import { Project } from '@langri-sha/projen-project'
import { SampleFile } from 'projen'

const pkg = {
  authorEmail: 'filip.dupanovic@gmail.com',
  authorName: 'Filip Dupanović',
  authorOrganization: false,
  authorUrl: 'https://langri-sha.com',
  bugsUrl: 'https://github.com/langri-sha/langri-sha.com/issues',
  license: 'MIT',
  licensed: true,
  peerDependencyOptions: {
    pinnedDevDependency: false,
  },
}

const project = new Project({
  name: 'langri-sha.com',
  package: {
    ...pkg,
    copyrightYear: '2016',
    homepage: 'https://langri-sha.com',
    minNodeVersion: '24.22.1',
    repository: 'langri-sha/langri-sha.com',
    type: 'module',

    deps: ['react-dom@19.3.1', 'react@19.3.1'],
    devDeps: ['@types/node@26.1.1'],
  },
  claude: {
    settings: {
      attribution: { commit: '', pr: '', sessionUrl: false },
    },
  },
  codeowners: {
    '*': '@langri-sha',
  },
  dagger: {
    workspace: {
      ignore: ['**/.next', '**/.tsbuild', '**/.terraform'],
      modules: {
        vitest: {
          source: 'dagger.io/js/vitest',
          settings: {
            packageManager: 'pnpm',
            baseImageAddress: 'node:24-slim',
          },
        },
        web: {
          source: 'github.com/langri-sha/dagger/next@v2.5.0',
          settings: { app: 'apps/web', outDir: 'dist' },
          check: { skip: ['builds'] },
        },
        'voice-editor': {
          source: 'github.com/langri-sha/dagger/next@v2.5.0',
          settings: { app: 'apps/voice-editor', outDir: 'dist' },
          check: { skip: ['builds'] },
        },
        'preview-router-image': {
          source: 'github.com/langri-sha/dagger/nginx@v2.5.0',
          settings: {
            context: 'apps/preview',
            spec: 'apps/preview/nginx.json',
          },
          check: { skip: ['config', 'responses'] },
        },
        'posthog-proxy-image': {
          source: 'github.com/langri-sha/dagger/nginx@v2.5.0',
          settings: {
            context: 'apps/posthog',
            spec: 'apps/posthog/nginx.json',
          },
          check: { skip: ['config', 'responses'] },
        },
        'web-image': {
          source: 'github.com/langri-sha/dagger/nginx@v2.5.0',
          settings: {
            context: 'apps/web',
            spec: 'apps/web/nginx.json',
            content: 'dag://web/build',
            contentPath: 'dist',
          },
          check: { skip: ['config', 'responses'] },
        },
        'voice-editor-image': {
          source: 'github.com/langri-sha/dagger/nginx@v2.5.0',
          settings: {
            context: 'apps/voice-editor',
            spec: 'apps/voice-editor/nginx.json',
            content: 'dag://voice-editor/build',
            contentPath: 'dist',
            variables: ['BASE_PATH='],
          },
          check: { skip: ['config', 'responses'] },
        },
      },
    },
  },
  editorConfig: {},
  eslint: {
    ignorePatterns: ['**/next-env.d.ts', '**/renovate.d.ts', '**/swcrc.d.ts'],
    config: [
      {
        rules: {
          'react/no-unknown-property': ['error', { ignore: ['css'] }],
        },
      },
    ],
  },
  githubTemplates: {},
  husky: {
    'pre-commit': 'lint-staged',
  },
  lintStaged: {},
  lintSynthesized: {},
  prettier: {
    ignorePatterns: ['*.frag', 'next-env.d.ts', 'renovate.d.ts', 'swcrc.d.ts'],
  },
  pnpmWorkspace: {
    packages: ['apps/*', 'packages/*'],
    minimumReleaseAgeExclude: ['@langri-sha/*', ...Project.presetPackages],
    allowBuilds: {
      'core-js': false,
      sharp: true,
    },
  },
  readme: {
    filename: 'readme.md',
  },
  renovate: {
    extends: ['github>langri-sha/renovate-config'],
    customManagers: [
      {
        // Keep the React version pinned in the shared ESLint flat config
        // (`settings.react.version` in packages/eslint-config/src/index.js) in
        // lockstep with the `react` dependency. We pin instead of using
        // `version: 'detect'` because eslint-plugin-react's version-detection
        // path calls the context.getFilename() removed in ESLint 10 and only
        // survives via the @eslint/compat shim; pinning sidesteps that fragile
        // path, and this manager bumps the pin whenever `react` is updated.
        customType: 'regex',
        datasourceTemplate: 'npm',
        depNameTemplate: 'react',
        managerFilePatterns: ['/^packages/eslint-config/src/index\\.js$/'],
        matchStrings: ["react:\\s*\\{\\s*version:\\s*'(?<currentValue>[^']+)'"],
      },
    ],
  },
  swcrc: {},
  typeScriptConfig: {
    config: {
      references: [{ path: './apps/voice-editor' }, { path: './apps/web' }],
    },
  },
  vitest: true,
  worktrunk: {},
  skills: {
    ignore: false,
    skills: [
      {
        source: 'langri-sha/skills',
        ref: 'v1.1.0',
        skills: ['create-commit', 'create-pr'],
      },
    ],
  },
})

project.package?.addField('private', true)
project.package?.addField('packageManager', 'pnpm@12.26.0')
project.package?.addEngine('pnpm', '>= 11.0.0')

project.package?.setScript('build', 'pnpm run --filter @langri-sha/web build')
project.package?.setScript('start', 'pnpm run --filter @langri-sha/web start')
project.package?.setScript('test', 'pnpm exec vitest --passWithNoTests')

project.gitignore.addPatterns('next-env.d.ts')

project.gitattributes.addAttributes(
  'readme',
  'text=auto',
  'linguist-language=Markdown',
)

const subproject = (project: Project) => {
  new SampleFile(project, project.package?.entrypoint ?? 'src/index.ts', {
    contents: 'export {}',
  })

  project.package?.addField('repository', {
    type: 'git',
    url: 'git+https://github.com/langri-sha/langri-sha.com.git',
    directory: path.relative(
      path.dirname(fileURLToPath(import.meta.url)),
      project.outdir,
    ),
  })
}

project.addSubproject(
  {
    name: '@langri-sha/fonts',
    outdir: path.join('packages', 'fonts'),
    npmIgnore: {},
    readme: {
      filename: 'readme.md',
    },
    typeScriptConfig: {
      config: {
        compilerOptions: { outDir: '.tsbuild' },
        include: ['src'],
      },
    },
    package: {
      ...pkg,
      copyrightYear: '2026',
      type: 'module',
      devDeps: [
        '@fontsource/cinzel-decorative@5.3.0',
        '@types/node@26.1.1',
        'subset-font@2.10.0',
      ],
    },
  },
  subproject,
  (project) => {
    project.package?.addField('private', true)
    project.package?.addField('version', '0.1.0')
    project.package?.addField('main', 'dist/index.js')
    project.package?.addField('types', 'dist/index.d.ts')
    project.package?.setScript('generate-font', 'node scripts/generate.mjs')
    project.package?.setScript('build', 'node scripts/build.mjs')
    project.package?.setScript('prepare', 'pnpm run build')
    project.gitignore.addPatterns('/dist/', '/.tsbuild/')
  },
)

project.addSubproject(
  {
    name: '@langri-sha/next',
    outdir: path.join('packages', 'next'),
    npmIgnore: {},
    readme: {
      filename: 'readme.md',
    },
    typeScriptConfig: {
      config: {
        extends: [
          '@langri-sha/tsconfig/project.json',
          '@langri-sha/tsconfig/react.json',
        ],
        compilerOptions: {
          outDir: '.tsbuild',
        },
        include: ['src'],
      },
    },
    package: {
      ...pkg,
      copyrightYear: '2026',
      type: 'module',
      peerDeps: [
        '@emotion/cache@^11.14.0',
        '@emotion/react@^11.14.0',
        'next@^16.0.0',
        'react@^19.0.0',
      ],
      devDeps: ['@types/react@19.3.3', 'next@16.5.0'],
    },
  },
  subproject,
  (project) => {
    project.package?.addField('private', true)
    project.package?.addField('version', '0.1.0')
    project.package?.addField('sideEffects', false)
    project.package?.addField('main', 'src/index.ts')
    project.package?.addField('types', 'src/index.ts')
    project.package?.addField('exports', {
      '.': './src/index.ts',
      './emotion-registry': './src/emotion-registry.tsx',
    })
    project.package?.addField('peerDependenciesMeta', {
      next: { optional: true },
    })
    project.gitignore.addPatterns('/.tsbuild/')
  },
)

project.addSubproject(
  {
    name: '@langri-sha/glsl-loader',
    outdir: path.join('packages', 'glsl-loader'),
    npmIgnore: {},
    readme: {
      filename: 'readme.md',
    },
    typeScriptConfig: {
      config: {
        compilerOptions: {
          erasableSyntaxOnly: true,
          outDir: '.tsbuild',
        },
        include: ['src'],
      },
    },
    package: {
      ...pkg,
      copyrightYear: '2026',
      type: 'module',
    },
  },
  subproject,
  (project) => {
    project.package?.addField('private', true)
    project.package?.addField('version', '0.1.0')
    project.package?.addField('main', 'src/index.ts')
    project.package?.addField('types', 'src/index.ts')
    project.gitignore.addPatterns('/.tsbuild/')
  },
)

project.addSubproject(
  {
    name: '@langri-sha/voice',
    outdir: path.join('packages', 'voice'),
    npmIgnore: {},
    readme: {
      filename: 'readme.md',
    },
    typeScriptConfig: {
      config: {
        compilerOptions: {
          lib: ['DOM', 'ESNext'],
          outDir: '.tsbuild',
        },
        include: ['src'],
      },
    },
    package: {
      ...pkg,
      copyrightYear: '2026',
      type: 'module',
    },
  },
  subproject,
  (project) => {
    project.package?.addField('private', true)
    project.package?.addField('version', '0.1.0')
    project.package?.addField('main', 'src/index.ts')
    project.package?.addField('types', 'src/index.ts')
    project.gitignore.addPatterns('/.tsbuild/')
  },
)

project.synth()
