// declare global {
//     interface Window {
//         dataLayer: Record<string, any>[];
//     }
// }

// export const trackEvent = (eventName: string, payload: Record<string, any> = {}) => {
//     if (typeof window === "undefined") return;
//     window.dataLayer = window.dataLayer || [];
//     window.dataLayer.push({
//         event: eventName,
//         ...payload,
//     });

//     console.log("Tracked Event:", eventName, payload);
// };

declare global {
    interface Window {
        dataLayer: Record<string, any>[];

        gtag?: (
            command: string,
            eventName: string,
            payload?: Record<string, any>
        ) => void;
    }
}

export const trackEvent = (
    eventName: string,
    payload: Record<string, any> = {}
) => {

    if (typeof window === "undefined") return;

    window.dataLayer = window.dataLayer || [];

    window.dataLayer.push({
        event: eventName,
        ...payload,
    });
    if (typeof window.gtag === "function") {
        window.gtag("event", eventName, payload);

    } else {
        console.log("GTAG NOT AVAILABLE");
    }

    console.log("Tracked Event:", eventName, payload);
};