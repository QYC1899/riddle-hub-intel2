import { useState, useEffect } from 'react';
import { Clock, Globe } from 'lucide-react';

const timezones = [
  { name: 'Local Time', zone: Intl.DateTimeFormat().resolvedOptions().timeZone },
  { name: 'UTC-12', zone: 'Etc/GMT+12' },
  { name: 'UTC-11', zone: 'Etc/GMT+11' },
  { name: 'UTC-10', zone: 'Etc/GMT+10' },
  { name: 'UTC-9', zone: 'Etc/GMT+9' },
  { name: 'UTC-8', zone: 'Etc/GMT+8' },
  { name: 'UTC-7', zone: 'Etc/GMT+7' },
  { name: 'UTC-6', zone: 'Etc/GMT+6' },
  { name: 'UTC-5', zone: 'Etc/GMT+5' },
  { name: 'UTC-4', zone: 'Etc/GMT+4' },
  { name: 'UTC-3', zone: 'Etc/GMT+3' },
  { name: 'UTC-2', zone: 'Etc/GMT+2' },
  { name: 'UTC-1', zone: 'Etc/GMT+1' },
  { name: 'UTC', zone: 'UTC' },
  { name: 'UTC+1', zone: 'Etc/GMT-1' },
  { name: 'UTC+2', zone: 'Etc/GMT-2' },
  { name: 'UTC+3', zone: 'Etc/GMT-3' },
  { name: 'UTC+4', zone: 'Etc/GMT-4' },
  { name: 'UTC+5', zone: 'Etc/GMT-5' },
  { name: 'UTC+6', zone: 'Etc/GMT-6' },
  { name: 'UTC+7', zone: 'Etc/GMT-7' },
  { name: 'UTC+8', zone: 'Etc/GMT-8' },
  { name: 'UTC+9', zone: 'Etc/GMT-9' },
  { name: 'UTC+10', zone: 'Etc/GMT-10' },
  { name: 'UTC+11', zone: 'Etc/GMT-11' },
  { name: 'UTC+12', zone: 'Etc/GMT-12' },
];

export function TimezoneClock() {
  const [selectedZone, setSelectedZone] = useState(timezones[0].zone);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date, zone: string) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date);
  };

  const formatDate = (date: Date, zone: string) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-all shadow-sm hover:shadow-md"
      >
        <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        <span className="text-sm font-medium text-gray-900 dark:text-white">
          {formatTime(currentTime, selectedZone)}
        </span>
        <Globe className="w-4 h-4 text-gray-500" />
      </button>

      {isExpanded && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl z-50 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="font-semibold text-gray-900 dark:text-white">Timezone Selector</span>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatTime(currentTime, selectedZone)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {formatDate(currentTime, selectedZone)}
              </div>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {timezones.map((tz) => (
              <button
                key={tz.zone}
                type="button"
                onClick={() => {
                  setSelectedZone(tz.zone);
                  setIsExpanded(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                  selectedZone === tz.zone ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{tz.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{tz.zone}</div>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    {formatTime(currentTime, tz.zone)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
