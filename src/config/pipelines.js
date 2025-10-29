module.exports = {
  MADRID: {
    pipelineId: process.env.MADRID_PIPELINE_ID,
    stageId: process.env.MADRID_STAGE_FORM_SUBMITTED,
    // Inactive stage IDs: deals in these stages are considered "inactive"
    // and won't prevent creation of new deals
    inactiveStageIds: (process.env.MADRID_INACTIVE_STAGE_IDS || '').split(',').filter(Boolean)
  },
  BCN: {
    pipelineId: process.env.BCN_PIPELINE_ID,
    stageId: process.env.BCN_STAGE_FORM_SUBMITTED,
    // Inactive stage IDs: deals in these stages are considered "inactive"
    // and won't prevent creation of new deals
    inactiveStageIds: (process.env.BCN_INACTIVE_STAGE_IDS || '720711126,720711127,720711128,720711129').split(',').filter(Boolean)
  }
};
