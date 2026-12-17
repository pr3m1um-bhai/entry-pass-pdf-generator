export type PaymentStatus = "approved" | "verified" | "pending" | "unpaid";

export type QrMode = "info" | "url" | "text";

export interface FormState {
  // Event information
  institutionName: string;
  eventTitle: string;
  eventSubtitle: string;
  eventDate: string;
  eventVenue: string;
  passType: string;

  // Participant information
  fullName: string;
  participantId: string;
  registrationNumber: string;
  batch: string;
  department: string;
  mobile: string;
  tshirtSize: string;
  bloodGroup: string;

  // Guest information
  spouseAttending: boolean;
  parentsAttending: boolean;
  childrenAttending: boolean;
  personalDriver: boolean;

  // Additional information
  totalOverride: boolean;
  totalOverrideValue: number;
  accommodation: string;
  accommodationCustom: string;
  paymentStatus: PaymentStatus;
  instructions: string;
  committeeName: string;
  footerLeft: string;
  footerRight: string;

  // Branding
  navyColor: string;
  goldColor: string;
  qrMode: QrMode;
  qrUrl: string;
  qrText: string;
}

export type FormErrors = Partial<Record<keyof FormState, string>>;

export const TSHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export const ACCOMMODATION_OPTIONS = [
  "Not Requested",
  "Requested",
  "Confirmed",
] as const;

export const PAYMENT_OPTIONS: { value: PaymentStatus; label: string }[] = [
  { value: "approved", label: "Approved" },
  { value: "verified", label: "Verified" },
  { value: "pending", label: "Pending" },
  { value: "unpaid", label: "Unpaid" },
];
