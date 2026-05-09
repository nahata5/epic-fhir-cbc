interface ErrorDisplayProps {
  message: string;
  detail?: string;
}

export default function ErrorDisplay({ message, detail }: ErrorDisplayProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md">
        <div className="text-red-600 text-xl font-semibold mb-2">{message}</div>
        {detail && <p className="text-gray-600 text-sm">{detail}</p>}
      </div>
    </div>
  );
}
