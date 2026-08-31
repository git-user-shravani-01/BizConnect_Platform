const getHomeData = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Welcome to BizConnect API",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

module.exports = {
  getHomeData,
};
