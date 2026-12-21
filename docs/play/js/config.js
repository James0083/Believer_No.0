/* 미정 값 한 곳 관리. 값을 정하면 null 대신 문자열로 바꾼다. */
window.SAIMUN_CONFIG = {
  /* true이면 비밀번호·코드 값이 미정인 관문이 미리보기로 열린다. 값 확정 후 false. */
  previewWhenUnset: true,

  caseBook: {
    /* 사건책을 여는 암호(임시). 나중에 short uuid 등으로 바꾼다. 지류 단서인 박수철 명함 뒷면에 적혀 있고, 포털 비밀번호로도 쓴다(사용자 결정).
       정적 사이트라 소스를 보면 알 수 있으므로 실제 보안 장치가 아니다. */
    code: "wlgPfjqm",
    coverSkipMinutes: 60      /* 이 시간 안에 다시 오면 표지를 건너뛴다 */
  },

  sound: {
    src: null,                /* 실제 배경음악 파일 경로. 비어 있으면 테스트용 오르골 소리를 쓴다 */
    volume: .5,               /* 소리 조절 막대의 처음 위치 0~1 */
    maxVolume: .32            /* 막대를 끝까지 올렸을 때의 실제 크기 0~1 */
  },

  today: "2016.10.30 (일)",      /* 플레이어의 시점 */
  domain: null,                 /* 게임 도메인(saimun 영문 표기, 도메인 미정) */
  portal: {
    id: "clapsteel0530",        /* 명함 앞면 메일 주소의 @ 앞부분 */
    password: "wlgPfjqm",       /* 명함 뒷면 손글씨. 사건책 암호와 같은 값 */
    mailDomain: "saimun.com"    /* clapsteel0530@ 뒤의 포털 도메인 */
  },
  mail: {
    fromId: "lotus001",         /* 첫 메일을 보낸 주소의 @ 앞부분. 이름은 어디에도 밝히지 않는다(7.8) */
    fromDomain: "yeonseonghoe.kr", /* @ 뒤의 연성회 주소 */
    to: null,
    subject: "서지혜 씨를 찾고 계신가요?",
    date: "2016.10.22 (토)",    /* 서지혜가 사라진 다음날, 토요일. 다음날 일요일(10.23), 박수철은 봉사에서 돌아오는 신도와 간부 사이에 섞여 본당으로 잠입한다(사용자 결정) */
    homepageAddress: "yeonseonghoe.kr"       /* 메일 본문 마지막 줄의 홈페이지 주소 */
  },
  /* 신도 전용. 아이디는 lotus + 신도 번호 세 자리. 처음 받는 비밀번호는 모두 같고, 바꾸지 않은 사람이 많다 */
  member: {
    ids: ["lotus213", "lotus002", "lotus003", "lotus004", "lotus005", "lotus006"],   /* 서지혜와 비밀번호를 바꾸지 않은 간부. 번호는 content.js의 신도명부와 같아야 한다 */
    password: "toqur2000"    /* 김병철의 포스트잇 "새벽+창립년도"를 한글 자판 그대로 친 값 */
  },
  journal: { password: "0062008" },   /* 동생(한미정)의 신도 번호 + 동생에게 처음 약속한 해. 한상훈 본인이 바꾼 비밀번호 */
  /* 보관함 자료마다 열 수 있는 아이디. 비밀번호는 기도일지만 다르다 */
  gates: { journal: ["lotus007"], siblings: ["lotus006"], "after-mijeong": ["lotus006"], "after-jaeseong": ["lotus004"],
    records: ["lotus002", "lotus003", "lotus004", "lotus005", "lotus006"] },   /* 회의록은 참석자 계정으로 연다 */
  vault: {
    authCode: "KQ7-4MX",         /* 인증 코드. 미분류자료의 쪽지 조각 두 장에 나누어 적는다 */
    requiredMaterialKeys: ["roster", "confession", "messages", "recontact"]   /* 코드와 함께 확인해야 하는 자료. 보관함을 열 때 필요한 간부 번호가 모두 여기서 나온다 */
  },
  recontact: { date: "2016.10.21 (금)", time: "오후 6:40" },   /* 재연락 문자. 본문은 content.js */
  /* 결말: 모든 사건을 추리하고 박수철이 납치된 곳을 찾았을 때 열린다. 값이 정해지면 previewWhenUnset을 false로. */
  ending: {
    requiredClueKeys: [],       /* 모두 확인해야 하는 단서의 키(미정) */
    abductionPlace: null        /* 박수철이 납치된 곳(미정) */
  }
};
