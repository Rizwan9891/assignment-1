export const getCommonTrackingData = (userContext?: any) => {
    return {
        user_id: userContext?.userId || "",
        buyer_state: userContext?.state || "UNKNOWN",
        license_type: userContext?.licenseType || "",
        user_type: userContext?.userType || "",
        is_logged_in: userContext?.isLoggedIn || false,
        age_verified: userContext?.ageVerified || false,
    };
};