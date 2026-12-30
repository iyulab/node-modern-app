import { app } from './shell.js';

// 셸의 공개 표면 — 목록은 `shell.ts` 한 곳에 있다.
export * from './shell.js';

// ── LOB 레이아웃 프리미티브 ───────────────────────────────────────────────
// 셸 **안쪽**(페이지 본문)의 반복 골격. 종전에는 이 자리에 제공물이 0개였고, 소비앱이
// 화면마다 같은 구조를 손으로 다시 짰다(라벨-값 그리드 41곳·카드 30여 곳이 실측된 형태).
// 등록은 side-effect 이므로 import 만으로 커스텀 엘리먼트가 정의된다.
export { PageHeader } from './components/PageHeader.js';
export { GroupBox } from './components/GroupBox.js';
export { InfoSection } from './components/InfoSection.js';
export { InfoField, isBlank } from './components/InfoField.js';
export { EmptyState } from './components/EmptyState.js';
export { Timeline } from './components/Timeline.js';
export { TimelineItem } from './components/TimelineItem.js';
export type { TimelineItemColor } from './components/TimelineItem.js';
export { ActionBar } from './components/ActionBar.js';
export { MasterDetailLayout } from './components/MasterDetailLayout.js';
export type { MasterDetailLayoutEventMap } from './components/MasterDetailLayout.js';
export { SidePanel } from './components/SidePanel.js';
export { Wizard } from './components/Wizard.js';
export { StageFlow } from './components/StageFlow.js';
export type { StageFlowItem, StageFlowTone, StageFlowDescriptionPlacement } from './components/StageFlow.js';
export { AttentionList } from './components/AttentionList.js';
export type { AttentionItem, AttentionTone } from './components/AttentionList.js';
export { DecisionList } from './components/DecisionList.js';
export type { DecisionItem, DecisionOption, DecisionItemDetail, DecisionChooseDetail, DecisionListAppearance } from './components/DecisionList.js';
export { InlineEdit } from './components/InlineEdit.js';
export type { InlineEditEventMap } from './components/InlineEdit.js';
export type { WizardStep, WizardStepState, WizardStepChangeDetail, WizardEventMap } from './components/Wizard.js';

// Screen-level keys with the typing guards written once.
export { bindKeys } from './keys.js';
export type { KeyHandler, KeyBindingOptions } from './keys.js';

export default app;
