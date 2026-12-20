# 신도 0번 저장소 구조

| 폴더 | 내용 | 공개 여부 |
| --- | --- | --- |
| `docs/` | GitHub Pages 게시 폴더. 이 폴더만 웹에 공개됩니다. | 공개 |
| `docs/admin/` | 관리자용 페이지: 연성회 허브(`index.html`), 지류 단서 프롬프트(`clue-prompts/`). 나중에 관리자 코드를 넣는 자리입니다. | 공개 |
| `docs/play/` | 사용자용 플레이 화면(웹 단서 사이트). 예전 `web2`입니다. | 공개 |
| `docs/index.html`, `docs/web2/`, `docs/clue-prompts/` | 예전 주소를 새 주소로 넘겨 주는 리다이렉트 페이지 | 공개 |
| `archive/` | 이전 버전. 플레이 화면 개발 때 참고용 | 저장소에만 |
| `archive/web-v1-prototype/` | 데스크톱 OS형 첫 프로토타입과 그 이미지(`assets/`) | 저장소에만 |
| `archive/web-shell/` | `web2` 전에 만든 사이문 웹 단서 셸 | 저장소에만 |
| `archive/hub-v1/` | 예전 관리자 허브 사본(웹 단서 카드 추가 전) | 저장소에만 |
| `archive/settings/` | 옛 설정 사본(v2.3~v5.3, 설정 마스터 등) | 로컬 전용(.gitignore) |
| `reference/` | 현재 설정·제작 지침(웹단서 제작지침, 구현현황, 플레이 체크리스트, 정본 로컬 사본, 타임라인) | 로컬 전용(.gitignore) |
| `misc/` | 그 외 잡파일(TODO, 옛 테마 가이드) | 로컬 전용(.gitignore) |

- 설정 정본은 Drive의 부르릉 문서입니다. `reference/`의 정본 파일은 로컬 참고용 사본이며 커밋하지 않습니다.
- `reference/`, `archive/settings/`, `misc/`는 스포일러 문서가 들어 있어 `.gitignore`로 막아 둡니다.
- 공개 저장소에서는 GitHub 저장소 화면에서 `archive/` 등 커밋된 폴더가 보입니다. 완전히 숨기려면 저장소를 비공개로 바꿉니다.
