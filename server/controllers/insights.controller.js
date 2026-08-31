const getInsights = async (req, res) => {
  try {
    // Figma-aligned analytics seed. Replace these values later with
    // aggregations from real profile/search/action event collections.
    const data = {
      profileViews: 3456,
      searchAppearances: 7892,
      websiteClicks: 1245,
      callsReceived: 378,
      whatsappClicks: 542,
      profileChange: 32.4,
      searchChange: 28.7,
      websiteChange: 18.3,
      callsChange: 16.1,
      whatsappChange: 22.8,
      dailyViews: [
        320, 390, 440, 360, 315, 380, 410, 330, 360, 410, 460, 520, 680, 735,
        670, 610, 510, 420, 330, 280, 320, 350, 380, 410, 445, 460, 430, 390,
        340, 320,
      ],
      trafficSources: [
        ["Search Results", 54.3],
        ["Direct", 21.6],
        ["Category Pages", 12.7],
        ["Other Listings", 7.8],
        ["Social Media", 3.6],
      ],
      devices: [
        ["Mobile", 65.3],
        ["Desktop", 28.7],
        ["Tablet", 6.0],
      ],
      locations: [
        ["Pune, Maharashtra", 32.6],
        ["Mumbai, Maharashtra", 18.7],
        ["Nashik, Maharashtra", 9.3],
        ["Nagpur, Maharashtra", 6.8],
        ["Aurangabad, Maharashtra", 5.1],
      ],
      actions: [
        ["Website Clicks", 1245, 18.3],
        ["Calls Received", 378, 16.1],
        ["WhatsApp Clicks", 542, 22.8],
        ["Direction Requests", 189, 14.2],
        ["Enquiry Submissions", 231, 19.7],
      ],
      services: [
        ["Car Detailing", 1245],
        ["Ceramic Coating", 986],
        ["Paint Protection Film (PPF)", 745],
        ["Car Wash", 542],
        ["Interior Cleaning", 378],
      ],
    };
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Get Insights Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to fetch insights" });
  }
};

module.exports = { getInsights };
