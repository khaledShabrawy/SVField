// components/LiveMap.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { AgentLocation, LatLng } from '../types';
import { dataService } from '../services/dataService';
import Spinner from './Spinner';

interface MapPinProps {
  agent: AgentLocation;
  mapBounds: {
    minLat: number; maxLat: number;
    minLon: number; maxLon: number;
    width: number; height: number;
  };
}

const MapPin: React.FC<MapPinProps> = ({ agent, mapBounds }) => {
  // Simple projection: assumes a rectangular map area
  const x = ((agent.currentLocation.longitude - mapBounds.minLon) / (mapBounds.maxLon - mapBounds.minLon)) * mapBounds.width;
  const y = ((mapBounds.maxLat - agent.currentLocation.latitude) / (mapBounds.maxLat - mapBounds.minLat)) * mapBounds.height;

  const color = agent.type === 'supervisor' ? 'bg-red-700' : 'bg-blue-500';
  const complianceRing = (agent.routeCompliancePercentage !== undefined && agent.routeCompliancePercentage < 80)
    ? 'ring-4 ring-yellow-400'
    : '';

  return (
    <div
      className={`absolute ${color} w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-md ${complianceRing}`}
      style={{ left: `${x}px`, top: `${y}px`, transform: 'translate(-50%, -50%)' }}
      title={`${agent.name} (${agent.type === 'supervisor' ? 'مشرف' : 'مندوب'}) - ${agent.currentLocation.latitude.toFixed(3)}, ${agent.currentLocation.longitude.toFixed(3)} - زيارات اليوم: ${agent.visitsCompletedToday || 0} - التزام بالمسار: ${agent.routeCompliancePercentage || 'N/A'}%`}
      aria-label={`موقع ${agent.name}`}
    >
      <span className="sr-only">{agent.name}</span>
    </div>
  );
};


const LiveMap: React.FC = () => {
  const [agentLocations, setAgentLocations] = useState<AgentLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock map boundaries for Egypt (Cairo/Giza region focus)
  const mapBounds = {
    minLat: 29.8, maxLat: 30.2, // Latitude range for a segment of Egypt
    minLon: 30.8, maxLon: 31.4, // Longitude range
    width: 800, // Placeholder width, will be dynamic
    height: 600, // Placeholder height, will be dynamic
  };

  const fetchAgentLocations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await dataService.getAgentLocations();
      setAgentLocations(data);
    } catch (err) {
      console.error('Failed to fetch agent locations:', err);
      setError('فشل تحميل مواقع المندوبين والمشرفين.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAgentLocations();
    const interval = setInterval(fetchAgentLocations, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [fetchAgentLocations]);

  if (loading && agentLocations.length === 0) {
    return <Spinner />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-right">الخريطة المباشرة</h2>

      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex items-center justify-end mb-4">
          <span className="flex items-center ml-4 text-sm text-gray-600">
            <span className="w-3 h-3 bg-red-700 rounded-full ml-1"></span> المشرفون
          </span>
          <span className="flex items-center ml-4 text-sm text-gray-600">
            <span className="w-3 h-3 bg-blue-500 rounded-full ml-1"></span> المندوبون
          </span>
          <span className="flex items-center text-sm text-gray-600">
            <span className="w-4 h-4 ring-2 ring-yellow-400 rounded-full ml-1"></span> التزام منخفض بالمسار (&lt;80%)
          </span>
        </div>
        <div className="relative w-full overflow-hidden rounded-lg border border-gray-200" style={{ paddingBottom: '75%', minHeight: '400px' }}>
          {/* Static map image placeholder */}
          <img
            src="https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=800&height=600&center=lonlat:31.15,30.05&zoom=10&marker=lonlat:31.215,30.012;color:%23ff0000;size:medium|lonlat:31.332,30.061;color:%230000ff;size:medium&apiKey=YOUR_GEOAPIFY_API_KEY" // Replace with a real map service if needed. Using a generic Egypt map for now.
            alt="Live Map of Agent Locations"
            className="absolute top-0 left-0 w-full h-full object-cover"
            onLoad={(e) => {
                const img = e.currentTarget;
                mapBounds.width = img.offsetWidth;
                mapBounds.height = img.offsetHeight;
                // Force re-render to apply new mapBounds to pins
                setAgentLocations([...agentLocations]);
            }}
          />
          {agentLocations.map((agent) => (
            <MapPin key={agent.id} agent={agent} mapBounds={mapBounds} />
          ))}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
              <Spinner />
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md text-right">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">تفاصيل مواقع المندوبين والمشرفين</h3>
        {agentLocations.length === 0 ? (
          <p className="text-gray-500">لا توجد مواقع لعرضها.</p>
        ) : (
          <ul className="space-y-3">
            {agentLocations.map((agent) => (
              <li key={agent.id} className="border-b border-gray-200 pb-2">
                <p className="font-medium text-gray-900">{agent.name} ({agent.type === 'supervisor' ? 'مشرف' : 'مندوب'})</p>
                <p className="text-sm text-gray-600">
                  الموقع: {agent.currentLocation.latitude.toFixed(4)}, {agent.currentLocation.longitude.toFixed(4)}
                </p>
                <p className="text-sm text-gray-600">آخر تحديث: {new Date(agent.lastUpdated).toLocaleTimeString('ar-EG')}</p>
                <p className="text-sm text-gray-600">زيارات اليوم: {agent.visitsCompletedToday || 0}</p>
                <p className={`text-sm ${ (agent.routeCompliancePercentage || 0) < 80 ? 'text-yellow-600 font-semibold' : 'text-gray-600'}`}>
                  الالتزام بالمسار: {agent.routeCompliancePercentage || 'N/A'}%
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default LiveMap;