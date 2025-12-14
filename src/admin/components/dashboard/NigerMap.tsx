import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

interface Hotspot {
  name: string;
  x: number;
  y: number;
  users: number;
}

const hotspots: Hotspot[] = [
  { name: 'Niamey', x: 25, y: 75, users: 1250 },
  { name: 'Zinder', x: 65, y: 60, users: 480 },
  { name: 'Maradi', x: 50, y: 70, users: 320 },
  { name: 'Agadez', x: 55, y: 25, users: 150 },
  { name: 'Tahoua', x: 40, y: 50, users: 210 },
];

export default function NigerMap() {
  return (
    <Card className="bento-item-small animate-fade-in" style={{ animationDelay: '0.3s' }}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary" />
          Activité au Niger
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-[200px] bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl overflow-hidden">
          {/* Stylized Niger outline */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full opacity-20"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="0.5"
          >
            <path d="M15,80 Q20,85 30,80 L40,75 Q50,70 60,72 L75,68 Q85,60 80,45 L70,25 Q60,15 45,20 L30,30 Q20,40 15,55 Z" />
          </svg>
          
          {/* Hotspots */}
          {hotspots.map((spot, index) => (
            <div
              key={spot.name}
              className="absolute group cursor-pointer"
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              {/* Pulse effect */}
              <div 
                className="absolute w-4 h-4 rounded-full bg-primary/40 animate-pulse-soft"
                style={{ animationDelay: `${index * 0.3}s` }}
              />
              <div 
                className="absolute w-4 h-4 rounded-full bg-primary/20 hotspot"
                style={{ animationDelay: `${index * 0.5}s` }}
              />
              
              {/* Dot */}
              <div className="relative w-3 h-3 rounded-full bg-primary shadow-lg shadow-primary/30" />
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-soft whitespace-nowrap">
                  <p className="text-sm font-medium">{spot.name}</p>
                  <p className="text-xs text-muted-foreground">{spot.users} utilisateurs</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
