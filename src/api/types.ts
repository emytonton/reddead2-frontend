import type { components } from './schema'

type Schemas = components['schemas']

export type CategorySummary = Schemas['CategorySummary']
export type Item = Schemas['ItemOut']
export type ItemPage = Schemas['Page_ItemOut_']
export type Step = Schemas['StepOut']
export type ItemProgress = Schemas['ProgressOut']
export type StepProgress = Schemas['StepProgressOut']
export type ProgressSummary = Schemas['ProgressSummary']
export type Settings = Schemas['SettingsOut']
export type DataExport = Schemas['DataExport']
