/**
 * Algorithme officiel de contrôle bancaire Luhn (Mod 10)
 * et validation stricte des cartes bancaires (Visa, Mastercard, CB, American Express).
 */

export type CardBrand = "Visa" | "Mastercard" | "American Express" | "Carte Bancaire" | "Inconnue";

/**
 * Vérifie si le numéro respecte la formule de Luhn (utilisée par toutes les banques mondiales)
 */
export function isValidLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Détecte le réseau bancaire (Visa, Mastercard, Amex, CB)
 */
export function getCardBrand(cardNumber: string): CardBrand {
  const clean = cardNumber.replace(/\D/g, "");
  if (clean.startsWith("4")) return "Visa";
  if (
    /^(5[1-5]|2[2-7])/.test(clean) // Mastercard ranges
  ) {
    return "Mastercard";
  }
  if (/^3[47]/.test(clean)) return "American Express";
  if (/^6(011|5)/.test(clean)) return "Carte Bancaire";
  return "Carte Bancaire";
}

/**
 * Vérifie la date d'expiration (MM/AA)
 */
export function isValidExpiry(expiry: string): boolean {
  const match = expiry.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;

  const month = parseInt(match[1], 10);
  const yearShort = parseInt(match[2], 10);
  const fullYear = 2000 + yearShort;

  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-indexed

  if (fullYear < currentYear) return false;
  if (fullYear === currentYear && month < currentMonth) return false;
  if (fullYear > currentYear + 20) return false; // Max 20 years in future

  return true;
}

/**
 * Vérifie le code CVC (3 chiffres pour Visa/Mastercard/CB, 4 pour Amex)
 */
export function isValidCvc(cvc: string, brand?: CardBrand): boolean {
  const clean = cvc.replace(/\D/g, "");
  if (brand === "American Express") {
    return clean.length === 4 || clean.length === 3;
  }
  return clean.length === 3;
}

/**
 * Validation globale complète d'une carte bancaire
 */
export function validateCardDetails(
  cardNumber: string,
  expiry: string,
  cvc: string
): { valid: boolean; error?: string; brand: CardBrand } {
  const cleanNum = cardNumber.replace(/\D/g, "");
  const brand = getCardBrand(cleanNum);

  if (!cleanNum || cleanNum.length < 13) {
    return {
      valid: false,
      error: "Veuillez saisir un numéro de carte bancaire valide (16 chiffres).",
      brand,
    };
  }

  // 1. Validation de l'algorithme bancaire de Luhn
  if (!isValidLuhn(cleanNum)) {
    return {
      valid: false,
      error:
        "Numéro de carte bancaire invalide : Cette carte n'existe pas ou contient une faute de frappe (échec du contrôle de sécurité Luhn).",
      brand,
    };
  }

  // 2. Validation de la date d'expiration
  if (!isValidExpiry(expiry)) {
    return {
      valid: false,
      error: "Date d'expiration invalide ou expirée (format MM/AA requis, ex: 08/28).",
      brand,
    };
  }

  // 3. Validation du cryptogramme CVC
  if (!isValidCvc(cvc, brand)) {
    return {
      valid: false,
      error: "Code de sécurité CVC invalide (3 chiffres situés au dos de la carte).",
      brand,
    };
  }

  return { valid: true, brand };
}
