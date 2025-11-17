'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type Meeting = {
  name: string;
  start_time: string;
  end_time: string;
  uri: string;
  location: { join_url?: string; location?: string };
};

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMeetings = async () => {
      const res = await fetch('/api/meetings');
      const data = await res.json();
      setMeetings(data);
      setLoading(false);
    };
    fetchMeetings();
  }, []);

  return (
    <section className="max-w-3xl mx-auto py-10 px-4 space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-3xl font-bold text-orange-800"
      >
        My Scheduled Meetings
      </motion.h1>

      {loading ? (
        <p className="text-gray-500">Loading meetings...</p>
      ) : meetings.length === 0 ? (
        <p className="text-gray-500">No meetings found.</p>
      ) : (
        <ul className="space-y-4">
          {meetings.map((meeting, i) => (
            <motion.li
              key={meeting.uri}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="border border-gray-200 rounded-lg p-4 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-[#3daf84]">
                {meeting.name}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {new Date(meeting.start_time).toLocaleString()} →{' '}
                {new Date(meeting.end_time).toLocaleTimeString()}
              </p>
              {meeting.location?.join_url && (
                <a
                  href={meeting.location.join_url}
                  target="_blank"
                  className="text-sm text-blue-600 underline mt-2 inline-block"
                >
                  Join Meeting
                </a>
              )}
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
