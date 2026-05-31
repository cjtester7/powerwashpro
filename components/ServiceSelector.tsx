import React from 'react';
import { Home, Sparkles, Layers, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface ServiceOption {
  id: string;
  title: string;
  description: string;
  priceHint: string;
  icon: React.ComponentType<any>;
  gradient: string;
  textColor: string;
  borderColor: string;
}

const services: ServiceOption[] = [
  {
    id: 'House Wash',
    title: 'House Wash',
    description: 'Deep cleaning for siding, brick, & stucco. Removes mildew & dirt.',
    priceHint: 'From $199',
    icon: Home,
    gradient: 'from-blue-600/10 to-cyan-500/10 hover:from-blue-600/20 hover:to-cyan-500/20',
    textColor: 'text-blue-400',
    borderColor: 'border-blue-500/20 hover:border-blue-500/50',
  },
  {
    id: 'Driveway',
    title: 'Driveway',
    description: 'High-pressure blast for concrete & pavement. Erases oil & rust stains.',
    priceHint: 'From $99',
    icon: Sparkles,
    gradient: 'from-cyan-500/10 to-teal-500/10 hover:from-cyan-500/20 hover:to-teal-500/20',
    textColor: 'text-cyan-400',
    borderColor: 'border-cyan-500/20 hover:border-cyan-500/50',
  },
  {
    id: 'Roof',
    title: 'Roof Soft Wash',
    description: 'Low-pressure soft wash treatment. Safe removal of algae & moss streaks.',
    priceHint: 'From $249',
    icon: Layers,
    gradient: 'from-indigo-600/10 to-purple-500/10 hover:from-indigo-600/20 hover:to-purple-500/20',
    textColor: 'text-indigo-400',
    borderColor: 'border-indigo-500/20 hover:border-indigo-500/50',
  },
];

interface ServiceSelectorProps {
  onSelect: (serviceName: string) => void;
  disabled?: boolean;
  highlighted?: boolean;
}

export const ServiceSelector: React.FC<ServiceSelectorProps> = ({ onSelect, disabled = false, highlighted = false }) => {
  return (
    <div className="w-full max-w-4xl mx-auto mb-4 px-1">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono tracking-wider text-slate-400 uppercase flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${highlighted ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'}`} />
          {highlighted ? 'Select a Service (Recommended Hand-off)' : 'PowerWash Services'}
        </span>
        <span className="text-[10px] font-mono text-slate-500">Quick Selection Tool</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {services.map((service, index) => {
          const Icon = service.icon;
          return (
            <motion.button
              key={service.id}
              onClick={() => !disabled && onSelect(service.id)}
              disabled={disabled}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={disabled ? {} : { y: -2 }}
              whileTap={disabled ? {} : { scale: 0.98 }}
              className={`flex flex-col text-left p-4 rounded-xl bg-gradient-to-br ${service.gradient} border ${service.borderColor} transition-all duration-300 relative group cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-start justify-between w-full mb-2">
                <div className={`p-2 rounded-lg bg-slate-900/80 border border-slate-800 ${service.textColor} transition-transform group-hover:scale-110 duration-300`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900/60 text-slate-400 border border-slate-800/80">
                    {service.priceHint}
                  </span>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-white mb-1 group-hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                {service.title}
                <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-cyan-400" />
              </h3>

              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {service.description}
              </p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
