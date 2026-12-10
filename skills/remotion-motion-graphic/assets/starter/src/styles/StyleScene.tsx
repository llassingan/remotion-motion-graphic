import React from 'react';
import type {SceneProps} from './types';
import {Graph} from './Graph';
import {Minimal} from './Minimal';
import {DanKoe} from './DanKoe';
import {Kurzgesagt} from './Kurzgesagt';
import {MapRoute} from './MapRoute';
import {Breakdown} from './Breakdown';
import {LowPoly} from './LowPoly';
import {Minecraft} from './Minecraft';
import {StickFigure} from './StickFigure';
import {Zach} from './Zach';

export const StyleScene: React.FC<SceneProps> = (props) => {
  switch (props.style) {
    case 'graph':
      return <Graph {...props} />;
    case 'minimal':
      return <Minimal {...props} />;
    case 'dan-koe':
      return <DanKoe {...props} />;
    case 'kurzgesagt':
      return <Kurzgesagt {...props} />;
    case 'map-route':
      return <MapRoute {...props} />;
    case 'breakdown':
      return <Breakdown {...props} />;
    case 'low-poly':
      return <LowPoly {...props} />;
    case 'minecraft':
      return <Minecraft {...props} />;
    case 'stick-figure':
      return <StickFigure {...props} />;
    case 'zach':
      return <Zach {...props} />;
  }
};
