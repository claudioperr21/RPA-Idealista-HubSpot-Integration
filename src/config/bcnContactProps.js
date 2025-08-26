// Canonical API names for BCN contact properties in HubSpot.
// Edit ONLY if your portal uses different internal names.
module.exports = {
  // Core (existing)
  FECHA_CONTACTO: "bcn__fecha_de_contacto__manual_", // Date
  LEAD_SOURCE: "bcn__lead_source",                   // Dropdown (Marketplace)
  MARKETPLACE_L2: "platform_level_2__marketplaces___bcn_boutique_", // Dropdown (Idealista)

  // Brokers Level 2 (Dropdown/Text)
  BROKERS_L2: "platform_level_2__brokers___bcn_boutique_",

  // Community preference (Dropdown)
  COMMUNITY_PREF: "bcn__community_preference",

  // Dates (Date pickers)
  DESIRED_CHECKIN: "desired_check_in_date",
  DESIRED_CHECKOUT: "desired_check_out_date",

  // Misc BCN fields (Text/Dropdown/Number as created in HubSpot)
  AGE_RANGE: "age_range",
  UNIT_TYPE_PREF: "bcn__unit_type_preferred",
  COLIVING_BUDGET: "bcn__coliving_room_budget",
  PRIVATE_APT_BUDGET: "bcn__private_apartment_budget",
  LENGTH_OF_STAY: "desired_length_of_stay",
  ADDITIONAL_MSG_BCN: "additional_message_barcelona_",

  // Extra profile fields (as provided in your portal)
  RENEWAL_STATUS: "renewal_status",
  BIRTHDAY: "birthday",
  PROCEDENCE: "procedence",
  ACTUAL_STATUS_BCN: "actual_status__bcn_",
  LANGUAGE_PREF: "language_of_preference",

  // Card visibility hook for Barcelona Boutique Info section
  BUILDING_OF_INTEREST: process.env.BUILDING_OF_INTEREST_BCN_PROP || "building_of_interest__barcelona_"
};
