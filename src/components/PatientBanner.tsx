import type { PatientInfo } from "../lib/types";

interface PatientBannerProps {
  patient: PatientInfo;
}

export default function PatientBanner({ patient }: PatientBannerProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
      <span className="font-semibold text-lg text-gray-900">
        {patient.name}
      </span>
      <span className="text-gray-500 text-sm">DOB: {patient.birthDate}</span>
      <span className="text-gray-500 text-sm">MRN: {patient.mrn}</span>
    </div>
  );
}
