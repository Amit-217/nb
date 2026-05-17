import {
  getMyTestsService,
  getTestForTakingService,
  startTestService,
  submitTestService,
  getTestResultService,
} from '../services/studentTestService.js';

export const getMyTestsController = async (req, res, next) => {
  try {
    const tests = await getMyTestsService(req.user.userId);
    res.status(200).json({ tests });
  } catch (err) {
    next(err);
  }
};

export const getTestForTakingController = async (req, res, next) => {
  try {
    const data = await getTestForTakingService(req.params.id, req.user.userId);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const startTestController = async (req, res, next) => {
  try {
    const submission = await startTestService(req.params.id, req.user.userId);
    res.status(200).json({ submission });
  } catch (err) {
    next(err);
  }
};

export const submitTestController = async (req, res, next) => {
  try {
    const { answers, timedOut } = req.body;
    const result = await submitTestService(req.params.id, req.user.userId, answers, timedOut);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const getTestResultController = async (req, res, next) => {
  try {
    const data = await getTestResultService(req.params.id, req.user.userId);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};
