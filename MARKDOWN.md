# Markdown 글 작성

`src/content/posts/`에 `.md` 파일을 추가하면 Astro 빌드 때 첨부한 Tistory 렌더러와 본문 CSS가 자동 적용됩니다. Markdown 원본을 그대로 저장하며 별도 HTML 파일을 만들 필요가 없습니다. 파일명은 글 URL에 사용됩니다.

기존 Spectre 글 메타데이터를 파일 맨 위에 넣습니다.

```yaml
---
title: 글 제목
createdAt: 2026-12-07
description: 글 요약
tags: []
image: ../assets/cover.png
---
```

`image`는 실제 표지 이미지 경로로 지정합니다. 태그를 사용한다면 `src/content/tags.json`에 같은 ID를 등록합니다. `draft: true`인 글은 빌드 결과에 포함되지 않습니다.

본문의 줄바꿈, 빈 줄, 들여쓰기, 목록, 제목 사이 간격, 코드 블록은 제공된 `render.mjs`를 기반으로 처리합니다. `$…$`와 `$$…$$`는 KaTeX로 렌더링됩니다. KaTeX CSS와 글꼴은 빌드 결과에 함께 포함됩니다. 목차는 본문 제목에서 생성합니다. `.mdx`는 기존 Astro 처리 경로를 사용합니다.

일반 Markdown 이미지와 `![[image.png|300]]` 이미지 문법을 지원합니다. 글 옆의 상대 경로 이미지는 빌드 자산으로 포함됩니다. `public/` 아래 이미지는 `/images/example.png`처럼 참조할 수 있습니다. `public/`의 이미지 이름으로 wiki 이미지를 쓸 때는 경로까지 명시합니다.

첨부 렌더러는 표를 줄 단위 텍스트로 출력합니다. 이 동작도 유지했습니다. 노트 간 링크 연결과 주소 변환은 후속 작업으로 남겨 두었습니다. 일반 Markdown 링크는 기존 렌더러가 그대로 처리합니다.

제공된 CSS의 어두운 글자색에 맞춰 본문에만 흰 배경을 추가했습니다. 사이트의 나머지 Spectre 디자인은 r2 기준입니다.

GitHub에 소스를 올린 뒤 `pnpm install --frozen-lockfile`과 `pnpm build`를 실행하는 기존 배포 빌드에서 자동 적용됩니다. GitHub Pages용 `.github/workflows/deploy.yml`을 포함했습니다. 저장소의 Pages Source를 GitHub Actions로 설정하면 main 브랜치 변경마다 빌드하고 배포합니다. 현재 site 값은 `https://verybigsilver.github.io`이며 사용자 사이트 저장소 `verybigsilver.github.io`를 기준으로 합니다. 실제 계정과 저장소에 연결하는 작업은 인증 후 수행합니다.
