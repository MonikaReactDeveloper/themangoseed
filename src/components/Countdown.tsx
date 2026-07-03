import { useState, useEffect } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function Countdown() {
  const targetDate = new Date('2026-07-13T00:00:00');
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +targetDate - +new Date();
      if (difference <= 0) {
        return null;
      }
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!timeLeft) {
    return (
      <div className="text-center font-playfair text-xl font-semibold py-4" style={{ color: '#D4A853' }}>
        The Mango Seed is Released!
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 rounded-2xl max-w-lg mx-auto border" style={{ backgroundColor: 'rgba(44,36,23,0.3)', borderColor: 'rgba(212,168,83,0.2)' }}>
      <p className="font-ui text-[11px] font-bold uppercase tracking-[0.2em] mb-4 text-[#E8D5B7]">
        Launch Countdown — July 13, 2026
      </p>
      <div className="flex justify-center gap-6">
        {[
          { label: 'Days', value: timeLeft.days },
          { label: 'Hours', value: timeLeft.hours },
          { label: 'Min', value: timeLeft.minutes },
          { label: 'Sec', value: timeLeft.seconds },
        ].map((item, i) => (
          <div key={i} className="flex flex-col items-center min-w-[70px]">
            <span className="font-playfair text-3xl lg:text-4xl font-bold" style={{ color: '#D4A853' }}>
              {String(item.value).padStart(2, '0')}
            </span>
            <span className="font-ui text-[10px] font-medium uppercase tracking-wider mt-1 text-[#8B6F5E]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
