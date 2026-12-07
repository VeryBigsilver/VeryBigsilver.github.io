# VeryBigsilver · Spectre 원본 기반 시안

원본: [louisescher/spectre](https://github.com/louisescher/spectre/tree/35f2e911159a713e9e9156ebff38b9aad60f49fa), 버전 1.0.2.
테마의 원본 설명은 [Spectre 소개](https://spectre.lou.gg/projects/spectre)에서 볼 수 있습니다.

- 원본의 내비게이션, 2열 구성, 프로필과 카드 디자인, 원본 고스트는 유지했습니다.
- 움직이는 배경 문자는 렌더링하지 않습니다. 강조색은 청록(#42F2FF)입니다.
- 섹션과 목록 제목에는 터미널 스타일의 `>`를 붙였습니다.
- 사이트명은 VeryBigsilver입니다. 샘플 글, 소개, 프로젝트, 경력, 소셜 정보는 비워 두었습니다. 기존 섹션 제목과 메뉴는 그대로입니다.
- 데모 글이 비어 있어 검색 결과는 없습니다. 실제 글이 추가되면 빌드에서 검색 인덱스를 생성합니다. 사용자의 댓글 설정이 없으므로 Giscus는 활성화하지 않았습니다.
- 아직 배포하지 않았습니다. 나중에 공개할 때는 검색 노출용 robots 메타와 GitHub Pages 빌드 구성을 확인하세요.

Node.js 24와 pnpm 10.27.0 환경을 권장합니다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

정식 빌드를 확인하려면 `pnpm build` 후 `pnpm preview`를 실행하세요.

## 프로필 사진 바꾸기

1. 원하는 사진을 `public/profile/`에 넣습니다. 예: `public/profile/my-photo.webp`.
2. `src/content/profile.json`의 `file`에 파일 이름만 넣습니다. 예: `{"file":"my-photo.webp","alt":"프로필 사진"}`.
3. `file`이 빈 문자열이면 기본 Spectre 고스트를 표시합니다. 직접 넣은 사진에는 색상 필터를 적용하지 않습니다.

Tistory HTML 서식은 아직 연결하지 않았습니다. 다음 단계에서 실제 변환기의 출력 예시를 보고, 외부 레이아웃과 분리된 Markdown 글 본문에만 적용할 수 있습니다.
