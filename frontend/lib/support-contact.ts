export const privacyController = "José Demetrio Valencia Mota";
export const supportEmail = "jose.valencia.mota@gmail.com";

export function supportRequest(subject: string, body: string) {
    return "mailto:" + supportEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}
