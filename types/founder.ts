// ============================================================
// First Believer Fund — Founder Lifecycle Types
// ============================================================

export interface PipelineStage {
  applicationReceived: string | null        // ISO date
  applicationSource: 'social' | 'partner_referral' | 'other' | null
  businessIdeaSummary: string
  initialScreeningPass: boolean | null
  cultureTestScore: number | null           // 0-100
  socioeconomicIndexScore: number | null    // 0-100
  socialMediaVettingCompleted: boolean | null
  // DD steps
  dd_proofOfId: boolean
  dd_companiesHouseVerification: boolean
  dd_rightToWorkDeclaration: boolean
  dd_percentageShareholding: boolean
  dd_grantEligibilityDeclaration: boolean
  dd_convictionsDeclaration: boolean
  dd_bankAccountProvided: boolean
  dd_declarationAccurate: boolean
  dd_contentCapturePermission: boolean
  dd_adverseMediaSearch: boolean
  dd_socialMediaReview: boolean
  dd_directorDisqualificationCheck: boolean
  dd_bankruptcyInsolvencyCheck: boolean
  interviewScheduled: string | null
  interviewCompleted: boolean | null
  interviewNotes: string
  decision: 'accept' | 'waitlist' | 'reject' | 'pending' | null
  decisionDate: string | null
  offerSent: string | null
  offerAccepted: boolean | null
}

export interface OnboardingStage {
  welcomeCommsSent: string | null
  onboardingFormCompleted: boolean | null
  founderProfileBuilt: boolean | null
  donorMatched: string
  mentorMatched: string
  kickoffEventRsvp: boolean | null
  kickoffEventAttended: boolean | null
  brand_googleWorkspace: boolean
  brand_linkedin: boolean
  brand_shopify: boolean
  brand_notion: boolean
  brand_stripe: boolean
  brand_xero: boolean
  brand_aws: boolean
  brand_slack: boolean
  brand_adobeExpress: boolean
  brand_masterclass: boolean
  brand_apple: boolean
  brand_anthropic: boolean
  brand_openai: boolean
  brand_googleCloud: boolean
  brand_mixpanel: boolean
  brand_algolia: boolean
  brand_gamma: boolean
  brand_elevenlabs: boolean
  brand_stanStore: boolean
  brand_wisprFlow: boolean
  brand_fiverr: boolean
  brand_pipedrive: boolean
  brand_revolut: boolean
  brand_monday: boolean
  brand_replit: boolean
  brand_miro: boolean
  brand_beehiiv: boolean
  brand_justworks: boolean
  brand_descript: boolean
  brand_vanta: boolean
  brand_nordvpn: boolean
  brand_oracleNetsuite: boolean
  approvalToSendNewsletter: boolean | null
  addedToNewsletter: boolean | null
}

export interface ProgrammeModule {
  weekNumber: number
  videoWatched: boolean | null
  activitySubmitted: boolean | null
  submissionReviewed: boolean | null
  aiMentorCheckin: boolean | null
  cohortCheckinDone: boolean | null
  contentSharedToGroup: boolean | null
}

export interface MentorshipSession {
  sessionNumber: 1 | 2 | 3
  date: string | null
  completed: boolean | null
  hours: number | null
}

export interface GrantInstalment {
  instalmentNumber: 1 | 2 | 3 | 4
  percentage: 25
  amountGBP: number | null
  dateReleased: string | null
}

export interface ProgrammeStage {
  programmeStartDate: string | null
  modules: ProgrammeModule[]
  mentorshipSessions: MentorshipSession[]
  grantInstalments: GrantInstalment[]
  graduationEventRsvp: boolean | null
  graduationEventAttended: boolean | null
  npsScore: number | null
  founderBeliefScoreBaseline: number | null
  founderBeliefScorePost: number | null
  totalTechCostSavingsGBP: number | null
}

export interface AlumniStage {
  alumniNetworkJoined: boolean | null
  businessOperating1yr: boolean | null
  revenue1yr: number | null
  fteJobsCreated1yr: number | null
  followOnFundingSecured: boolean | null
  followOnFundingAmount: number | null
  annualEventRsvp: boolean | null
  annualEventAttended: boolean | null
  businessOperating2yr: boolean | null
  convertedToMentor: boolean | null
  convertedToDonor: boolean | null
}

export interface Founder {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  cohort: string
  stage: 'pipeline' | 'onboarding' | 'programme' | 'alumni' | 'rejected'
  createdAt: string
  updatedAt: string
  pipeline: PipelineStage
  onboarding: OnboardingStage
  programme: ProgrammeStage
  alumni: AlumniStage
}

// ============================================================
// Default values for each stage (used when creating a new founder)
// ============================================================

export const defaultPipeline: PipelineStage = {
  applicationReceived: null,
  applicationSource: null,
  businessIdeaSummary: '',
  initialScreeningPass: null,
  cultureTestScore: null,
  socioeconomicIndexScore: null,
  socialMediaVettingCompleted: null,
  dd_proofOfId: false,
  dd_companiesHouseVerification: false,
  dd_rightToWorkDeclaration: false,
  dd_percentageShareholding: false,
  dd_grantEligibilityDeclaration: false,
  dd_convictionsDeclaration: false,
  dd_bankAccountProvided: false,
  dd_declarationAccurate: false,
  dd_contentCapturePermission: false,
  dd_adverseMediaSearch: false,
  dd_socialMediaReview: false,
  dd_directorDisqualificationCheck: false,
  dd_bankruptcyInsolvencyCheck: false,
  interviewScheduled: null,
  interviewCompleted: null,
  interviewNotes: '',
  decision: 'pending',
  decisionDate: null,
  offerSent: null,
  offerAccepted: null,
}

export const defaultOnboarding: OnboardingStage = {
  welcomeCommsSent: null,
  onboardingFormCompleted: null,
  founderProfileBuilt: null,
  donorMatched: '',
  mentorMatched: '',
  kickoffEventRsvp: null,
  kickoffEventAttended: null,
  brand_googleWorkspace: false,
  brand_linkedin: false,
  brand_shopify: false,
  brand_notion: false,
  brand_stripe: false,
  brand_xero: false,
  brand_aws: false,
  brand_slack: false,
  brand_adobeExpress: false,
  brand_masterclass: false,
  brand_apple: false,
  brand_anthropic: false,
  brand_openai: false,
  brand_googleCloud: false,
  brand_mixpanel: false,
  brand_algolia: false,
  brand_gamma: false,
  brand_elevenlabs: false,
  brand_stanStore: false,
  brand_wisprFlow: false,
  brand_fiverr: false,
  brand_pipedrive: false,
  brand_revolut: false,
  brand_monday: false,
  brand_replit: false,
  brand_miro: false,
  brand_beehiiv: false,
  brand_justworks: false,
  brand_descript: false,
  brand_vanta: false,
  brand_nordvpn: false,
  brand_oracleNetsuite: false,
  approvalToSendNewsletter: null,
  addedToNewsletter: null,
}

export const defaultProgramme: ProgrammeStage = {
  programmeStartDate: null,
  modules: Array.from({ length: 10 }, (_, i) => ({
    weekNumber: i + 2, // weeks 2–11
    videoWatched: null,
    activitySubmitted: null,
    submissionReviewed: null,
    aiMentorCheckin: null,
    cohortCheckinDone: null,
    contentSharedToGroup: null,
  })),
  mentorshipSessions: [
    { sessionNumber: 1, date: null, completed: null, hours: null },
    { sessionNumber: 2, date: null, completed: null, hours: null },
    { sessionNumber: 3, date: null, completed: null, hours: null },
  ],
  grantInstalments: [
    { instalmentNumber: 1, percentage: 25, amountGBP: null, dateReleased: null },
    { instalmentNumber: 2, percentage: 25, amountGBP: null, dateReleased: null },
    { instalmentNumber: 3, percentage: 25, amountGBP: null, dateReleased: null },
    { instalmentNumber: 4, percentage: 25, amountGBP: null, dateReleased: null },
  ],
  graduationEventRsvp: null,
  graduationEventAttended: null,
  npsScore: null,
  founderBeliefScoreBaseline: null,
  founderBeliefScorePost: null,
  totalTechCostSavingsGBP: null,
}

export const defaultAlumni: AlumniStage = {
  alumniNetworkJoined: null,
  businessOperating1yr: null,
  revenue1yr: null,
  fteJobsCreated1yr: null,
  followOnFundingSecured: null,
  followOnFundingAmount: null,
  annualEventRsvp: null,
  annualEventAttended: null,
  businessOperating2yr: null,
  convertedToMentor: null,
  convertedToDonor: null,
}
