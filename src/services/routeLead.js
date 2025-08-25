const { ILC_MADRID, ILC_BARCELONA } = require('../config/constants');
const pipelines = require('../config/pipelines');
const owners = require('../config/owners');

module.exports = function routeLead(ilc) {
  if (ilc === ILC_MADRID) {
    return {
      city: 'MAD',
      pipelineId: pipelines.MADRID.pipelineId,
      stageId: pipelines.MADRID.stageId,
      ownerId: owners.JAIME
    };
  }
  if (ilc === ILC_BARCELONA) {
    return {
      city: 'BCN',
      pipelineId: pipelines.BCN.pipelineId,
      stageId: pipelines.BCN.stageId,
      ownerId: owners.GABY
    };
  }
  throw new Error(`Unknown ILC code: ${ilc}`);
};
