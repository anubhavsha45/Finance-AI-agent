const catchAsync = require("./../utils/catchAsync");
const appError = require("./../utils/appClass");
const { runAgent } = require("./../agent/agent");
exports.handleAgent = catchAsync(async (req, res, next) => {
  const { message } = req.body;

  const result = await runAgent(message, req.user._id);

  res.status(200).json({
    status: "success",
    data: {
      result,
    },
  });
});
