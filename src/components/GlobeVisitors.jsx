import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import Globe from 'globe.gl';
import countriesData from '../data/countries.json';
import worldGeoJson from '../data/world.json';
import './GlobeVisitors.css';

const GlobeVisitors = ({
  ordersCountries = ['Algeria', 'Egypt'],
  focus = { lat: 35.38, lng: 10.1815, altitude: 2 },
  countryVisits = [
    { x: 'DZ', y: 100 },
    { x: 'EG', y: 50 },
    { x: 'FR', y: 75 },
  ],
}) => {
  const globeContainerRef = useRef(null);
  const globeRef = useRef(null);

  useEffect(() => {
    if (!globeContainerRef.current) return;

    
    const getCountryName = (code) => {
      const country = countriesData.find((c) => c.code === code);
      if (country) {
        console.log(`Code ${code} corresponds to ${country.name}`);
        return country.name;
      } else {
        console.warn(`Country code not found: ${code}`);
        return '';
      }
    };

    
    const dataVisits = [];
    const matchingData = {};
    
    countryVisits.forEach((item) => {
      const countryName = getCountryName(item.x);
      if (countryName) {
        dataVisits.push(countryName);
        matchingData[countryName] = item.y;
      }
    });

    
    const colorSelection = (visits, country) => {
      return visits.includes(country) ? '#1f819e' : '#4fbedf';
    };

    const container = globeContainerRef.current;
    const maxVisits = Math.max(...countryVisits.map((item) => item.y));
    
    
    const colorScale = d3.scaleLinear()
      .domain([1, maxVisits])
      .range(['#b3e6d2', '#1d7c65']);

    
    const createOceanTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      
      
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#E8F4F8');    
      gradient.addColorStop(0.3, '#B8D4E3');  
      gradient.addColorStop(0.6, '#87CEEB');  
      gradient.addColorStop(0.8, '#5F9FCF');  
      gradient.addColorStop(1, '#4682B4');    
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      
      ctx.globalAlpha = 0.1;
      for (let i = 0; i < 8000; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 2;
        
        ctx.fillStyle = Math.random() > 0.5 ? 
          `rgba(255, 255, 255, ${Math.random() * 0.3})` : 
          `rgba(0, 100, 150, ${Math.random() * 0.2})`;
        ctx.fillRect(x, y, size, size);
      }
      
      
      ctx.globalAlpha = 0.05;
      for (let i = 0; i < 50; i++) {
        const y = Math.random() * canvas.height;
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
        ctx.lineWidth = Math.random() * 3 + 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        
        
        for (let x = 0; x <= canvas.width; x += 20) {
          const waveY = y + Math.sin(x * 0.01 + i) * (Math.random() * 10 + 5);
          ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }
      
      return canvas.toDataURL();
    };

    
    globeRef.current = new Globe(container)
      .globeImageUrl(createOceanTexture()) 
      .backgroundColor('rgba(232, 244, 248, 0.1)') 
      .width(container.offsetWidth)
      .height(container.offsetHeight)
      .showAtmosphere(true)
      .atmosphereColor('#B8D4E3') 
      .atmosphereAltitude(0.15)
      
      
      .hexPolygonsData(worldGeoJson.features)
      .hexPolygonResolution(3)
      .hexPolygonMargin(0.3)
      .hexPolygonUseDots(true)
      .hexPolygonAltitude(0.02)
      .hexPolygonColor(({ properties: d }) => {
        
        if (matchingData[d.name] !== undefined) {
          return colorScale(matchingData[d.name]);
        }
        return colorSelection(dataVisits, d.name);
      })
      .hexPolygonLabel(({ properties: d }) => {
        if (matchingData[d.name] !== undefined) {
          const flag = countriesData.find(c => c.name === d.name)?.flag || '🌍';
          return `
            <div style="
              background: rgba(0,0,0,0.8); 
              color: white; 
              padding: 10px; 
              border-radius: 8px; 
              font-family: Arial, sans-serif;
              text-align: center;
              min-width: 120px;
            ">
              <div style="font-size: 24px; margin-bottom: 5px;">${flag}</div>
              <b style="color: #ff9a00; font-size: 16px;">${d.name}</b><br>
              <span style="color: #4CAF50; font-size: 14px;">
                ${matchingData[d.name]} Visitors
              </span>
            </div>
          `;
        }
        return `
          <div style="
            background: rgba(0,0,0,0.7); 
            color: white; 
            padding: 8px; 
            border-radius: 4px; 
            font-family: Arial, sans-serif;
          ">
            ${d.name}
          </div>
        `;
      });

    
    const zoomOutFactor = 1;
    const adjustedFocus = {
      ...focus,
      altitude: (focus.altitude || 1) * zoomOutFactor,
    };

    globeRef.current.pointOfView(adjustedFocus, 4000);

    
    globeRef.current.controls().autoRotate = true;
    globeRef.current.controls().autoRotateSpeed = 3;

    
    const handleResize = () => {
      if (globeRef.current && globeContainerRef.current) {
        const container = globeContainerRef.current;
        globeRef.current
          .width(container.offsetWidth)
          .height(container.offsetHeight);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      
      if (globeRef.current) {
        globeRef.current._destructor && globeRef.current._destructor();
      }
    };
  }, [ordersCountries, focus, countryVisits]);

  return (
    <div
      ref={globeContainerRef}
      style={{ 
        width: '100%', 
        height: '600px',
        position: 'relative'
      }}
    />
  );
};

export default GlobeVisitors;