import { notFound } from "next/navigation";
import { BadgeCheck, FileText, Calendar, Globe, Loader } from "lucide-react";

// Mock data (replace with real API call)
const mockApplications = [
  {
    id: "1",
    country: "Canada",
    university: "University of Toronto",
    course: "Computer Science",
    intake: "Fall 2025",
    sop: "I want to study CS to build a better future.",
    status: "Under Review",
    updatedAt: "2025-07-20",
    documents: [
      { name: "Passport.pdf", url: "#", type: "PDF" },
      { name: "Transcript.jpg", url: "#", type: "Image" },
    ],
    timeline: [
      { status: "Submitted", date: "2025-07-15" },
      { status: "Under Review", date: "2025-07-20" },
    ],
  },
];

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const application = mockApplications.find((app) => app.id === id);
  if (!application) return notFound();

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Application to {application.university}
        </h2>
        <span className="inline-block text-xs px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
          {application.status}
        </span>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Detail label="Country" value={application.country} icon={<Globe />} />
        <Detail label="Course" value={application.course} icon={<FileText />} />
        <Detail label="Intake" value={application.intake} icon={<Calendar />} />
        <Detail
          label="Last Updated"
          value={application.updatedAt}
          icon={<Loader />}
        />
      </div>

      {/* SOP */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-1">
          Statement of Purpose
        </h3>
        <div className="bg-gray-50 border rounded-md p-4 text-sm text-gray-800 whitespace-pre-wrap">
          {application.sop}
        </div>
      </div>

      {/* Documents */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">
          Uploaded Documents
        </h3>
        <ul className="space-y-2">
          {application.documents.map((doc) => (
            <li key={doc.name} className="flex items-center gap-3 text-sm">
              <FileText className="w-4 h-4 text-gray-500" />
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-600 hover:underline"
              >
                {doc.name}
              </a>
              <span className="text-gray-400 text-xs">({doc.type})</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Timeline */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Timeline</h3>
        <ul className="space-y-2 text-sm">
          {application.timeline.map((item, index) => (
            <li key={index} className="flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-green-600" />
              <span className="text-gray-800">{item.status}</span>
              <span className="text-gray-400">— {item.date}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Detail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="border rounded-md p-4 flex items-center gap-4 bg-white shadow-sm">
      <div className="text-gray-500">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="font-medium text-sm text-gray-800">{value}</p>
      </div>
    </div>
  );
}
