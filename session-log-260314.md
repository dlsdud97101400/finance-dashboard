# 세션 로그 - 2026.03.14

## 작업 요약
1. obra/superpowers 스킬 프레임워크 설치 완료
2. team-attention/plugins-for-claude-natives 플러그인 설치 완료

---

## 1. 설치한 것: obra/superpowers

- **GitHub**: https://github.com/obra/superpowers
- **설명**: Agentic skills framework & software development methodology
- **버전**: 5.0.2 (작성자: Jesse Vincent)

### 클론 경로
```
~/.config/superpowers/skills/
```
(전체 레포 클론됨)

### 프로젝트 로컬 설치 경로
```
.claude/skills/     ← 14개 스킬 복사됨
.claude/commands/   ← 3개 슬래시 커맨드 복사됨
```

---

## 2. 설치된 스킬 목록 (14개)

| 스킬 | 설명 |
|------|------|
| brainstorming | 아이디어 → 스펙 정리 (브레인스토밍) |
| writing-plans | 플랜 작성 |
| executing-plans | 플랜 실행 |
| test-driven-development | TDD 워크플로우 |
| systematic-debugging | 체계적 디버깅 (4단계 프로세스) |
| verification-before-completion | 완료 전 검증 |
| subagent-driven-development | 서브에이전트 기반 개발 |
| dispatching-parallel-agents | 병렬 에이전트 디스패칭 |
| requesting-code-review | 코드 리뷰 요청 |
| receiving-code-review | 코드 리뷰 수신 |
| finishing-a-development-branch | 개발 브랜치 마무리 |
| using-git-worktrees | Git worktree 활용 |
| using-superpowers | 메인 스킬 (스킬 사용법 정의) |
| writing-skills | 새 스킬 작성 가이드 |

---

## 3. 설치한 것: team-attention/plugins-for-claude-natives

- **GitHub**: https://github.com/team-attention/plugins-for-claude-natives
- **설명**: 파워 유저를 위한 Claude Code 플러그인 모음 (13개 플러그인)

### 클론 경로
```
~/.config/plugins-for-claude-natives/
```

### 추가 설치된 스킬 (16개)

| 스킬 | 출처 플러그인 | 설명 |
|------|-------------|------|
| agent-council | agent-council | 다중 AI 모델 의견 수렴 & 합의 |
| vague | clarify | 모호한 요구사항 명확화 |
| unknown | clarify | 미지 요소 파악 |
| metamedium | clarify | 메타 분석 |
| dev-scan | dev | 개발 코드베이스 스캔 |
| tech-decision | dev | 기술 의사결정 |
| gmail | gmail | Gmail 관리 |
| google-calendar | google-calendar | Google 캘린더 관리 |
| review | interactive-review | 웹 UI 리뷰 도구 |
| kakaotalk | kakaotalk | 카카오톡 메시징 (macOS) |
| podcast | podcast | 팟캐스트 생성 |
| history-insight | session-wrap | 세션 히스토리 인사이트 |
| session-analyzer | session-wrap | 세션 분석 |
| session-wrap | session-wrap | 세션 마무리 |
| team-assemble | team-assemble | 에이전트 팀 조립 |
| youtube-digest | youtube-digest | 유튜브 영상 요약 |

---

## 4. 전체 설치된 슬래시 커맨드 (4개)

| 커맨드 | 출처 | 설명 |
|--------|------|------|
| `/brainstorm` | superpowers | 브레인스토밍 시작 |
| `/write-plan` | superpowers | 플랜 작성 |
| `/execute-plan` | superpowers | 플랜 실행 |
| `/wrap` | plugins-for-claude-natives | 세션 마무리 & 분석 |

---

## 5. 사용법

- Claude Code **재시작 후** 스킬 및 커맨드 자동 인식
- `/brainstorm` 으로 브레인스토밍 시작 가능
- 공식 플러그인 설치를 원하면: `/plugin install superpowers@claude-plugins-official`

---

## 5. 환경 정보

- **Claude Code 버전**: 2.1.45
- **OS**: Windows (Git Bash)
- **프로젝트 경로**: `C:\Users\gusdu\OneDrive\바탕 화면\Project_total\1st_project_260314`
- **날짜**: 2026-03-14
