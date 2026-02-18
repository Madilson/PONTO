
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Clock: React.FC = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-center">
      <div className="text-4xl md:text-6xl font-mono font-bold text-slate-900 tracking-tighter">
        {format(now, 'HH:mm:ss')}
      </div>
      <div className="text-sm md:text-base text-slate-500 font-medium mt-1">
        {format(now, "EEEE, d 'de' MMMM", { locale: ptBR })}
      </div>
    </div>
  );
};

export default Clock;
