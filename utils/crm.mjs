export const enquiryStages = {
  new: 'New enquiry',
  contacted: 'Contacted',
  'viewing-requested': 'Viewing requested',
  'viewing-scheduled': 'Viewing scheduled',
  'application-received': 'Application received',
  'under-review': 'Under review',
  accepted: 'Accepted',
  completed: 'Completed',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

const transitions = {
  new: ['contacted', 'viewing-requested', 'application-received', 'rejected', 'withdrawn'],
  contacted: ['viewing-requested', 'viewing-scheduled', 'application-received', 'rejected', 'withdrawn'],
  'viewing-requested': ['viewing-scheduled', 'application-received', 'rejected', 'withdrawn'],
  'viewing-scheduled': ['application-received', 'completed', 'rejected', 'withdrawn'],
  'application-received': ['under-review', 'withdrawn'],
  'under-review': ['accepted', 'rejected', 'withdrawn'],
  accepted: ['completed', 'withdrawn'],
  completed: [], rejected: [], withdrawn: [],
};

export const validEnquiryStage = value => typeof value === 'string' && Object.hasOwn(enquiryStages, value);
export const enquiryTransitions = stage => validEnquiryStage(stage) ? transitions[stage] : [];
export const enquiryStage = record => validEnquiryStage(record.enquiryStage) ? record.enquiryStage : 'new';
