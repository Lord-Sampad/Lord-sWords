/**
 * chartTypes.ts
 * Complete definitions for all Microsoft Word chart categories and sub-types.
 * Covers all 39 canonical Word chart variations:
 * - Column (7 types)
 * - Line (7 types)
 * - Pie (3 types)
 * - Bar (6 types)
 * - Area (3 types)
 * - Stock (1 type)
 * - XY Scatter (5 types)
 * - Radar (3 types)
 * - Combo (4 types)
 */

export type ChartCategory =
  | 'column'
  | 'line'
  | 'pie'
  | 'bar'
  | 'area'
  | 'stock'
  | 'scatter'
  | 'radar'
  | 'combo';

export interface ChartSeries {
  name: string;
  values: number[];
  color?: string;
  secondaryAxis?: boolean;
  type?: 'column' | 'line' | 'area'; // For combo charts
  xValues?: number[]; // For scatter charts
}

export interface ChartDataPayload {
  categories: string[];
  series: ChartSeries[];
}

export interface ChartTypeDef {
  id: string;
  category: ChartCategory;
  name: string;
  description: string;
  is3D?: boolean;
  defaultData?: ChartDataPayload;
}

export interface ChartCategoryDef {
  id: ChartCategory;
  name: string;
  icon: string;
  types: ChartTypeDef[];
}

export const DEFAULT_CATEGORIES = ['Category 1', 'Category 2', 'Category 3', 'Category 4'];

export const DEFAULT_SERIES: ChartSeries[] = [
  { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
  { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
  { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
];

export const STOCK_DATA: ChartDataPayload = {
  categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  series: [
    { name: 'High', values: [29.5, 31.0, 30.2, 32.5, 31.8], color: '#107C41' },
    { name: 'Low', values: [25.0, 26.2, 25.8, 27.0, 28.1], color: '#E11D48' },
    { name: 'Close', values: [28.2, 27.5, 29.8, 31.2, 29.0], color: '#2563EB' },
  ],
};

export const SCATTER_DATA: ChartDataPayload = {
  categories: ['Point 1', 'Point 2', 'Point 3', 'Point 4', 'Point 5', 'Point 6'],
  series: [
    {
      name: 'Sample A',
      values: [12, 19, 3, 5, 2, 3],
      xValues: [2, 4, 6, 8, 10, 12],
      color: '#4472C4',
    },
    {
      name: 'Sample B',
      values: [7, 11, 5, 8, 3, 7],
      xValues: [1, 3, 5, 7, 9, 11],
      color: '#ED7D31',
    },
  ],
};

export const RADAR_DATA: ChartDataPayload = {
  categories: ['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency'],
  series: [
    { name: 'Product A', values: [80, 90, 70, 85, 60], color: '#4472C4' },
    { name: 'Product B', values: [65, 75, 85, 70, 95], color: '#ED7D31' },
  ],
};

export const COMBO_DATA: ChartDataPayload = {
  categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  series: [
    { name: 'Revenue', values: [150, 190, 220, 260, 310, 350], color: '#4472C4', type: 'column' },
    { name: 'Cost', values: [100, 120, 140, 160, 180, 210], color: '#ED7D31', type: 'column' },
    { name: 'Profit Margin %', values: [33, 37, 36, 38, 42, 40], color: '#A5A5A5', type: 'line', secondaryAxis: true },
  ],
};

export const CHART_CATEGORIES: ChartCategoryDef[] = [
  // 1. COLUMN (7 types)
  {
    id: 'column',
    name: 'Column',
    icon: 'BarChart2',
    types: [
      {
        id: 'column', // alias for clustered_column
        category: 'column',
        name: 'Clustered Column',
        description: 'Compare values across categories using vertical rectangles. Use when the order of categories is not important.',
      },
      {
        id: 'stacked_column',
        category: 'column',
        name: 'Stacked Column',
        description: 'Compare the contribution of each value to a total across categories.',
      },
      {
        id: '100_stacked_column',
        category: 'column',
        name: '100% Stacked Column',
        description: 'Compare the percentage that each value contributes to a total across categories.',
      },
      {
        id: '3d_clustered_column',
        category: 'column',
        name: '3-D Clustered Column',
        description: 'Compare values across categories using 3-D perspective columns.',
        is3D: true,
      },
      {
        id: '3d_stacked_column',
        category: 'column',
        name: '3-D Stacked Column',
        description: 'Display parts of a whole across categories with 3-D depth.',
        is3D: true,
      },
      {
        id: '3d_100_stacked_column',
        category: 'column',
        name: '3-D 100% Stacked Column',
        description: 'Display percentage contribution of each value across categories with 3-D perspective.',
        is3D: true,
      },
      {
        id: '3d_column',
        category: 'column',
        name: '3-D Column',
        description: 'Compare values across two categorical axes with three-dimensional perspective depth.',
        is3D: true,
      },
    ],
  },

  // 2. LINE (7 types)
  {
    id: 'line',
    name: 'Line',
    icon: 'TrendingUp',
    types: [
      {
        id: 'line',
        category: 'line',
        name: 'Line',
        description: 'Show continuous trends over time or categories. Ideal for continuous data.',
      },
      {
        id: 'stacked_line',
        category: 'line',
        name: 'Stacked Line',
        description: 'Display the trend of the contribution of each value over time or ordered categories.',
      },
      {
        id: '100_stacked_line',
        category: 'line',
        name: '100% Stacked Line',
        description: 'Display the trend of the percentage each value contributes over time.',
      },
      {
        id: 'line_markers',
        category: 'line',
        name: 'Line with Markers',
        description: 'Show trends over time with distinct circular markers on individual data values.',
      },
      {
        id: 'stacked_line_markers',
        category: 'line',
        name: 'Stacked Line with Markers',
        description: 'Show cumulative trends over time with highlighted markers on each data point.',
      },
      {
        id: '100_stacked_line_markers',
        category: 'line',
        name: '100% Stacked Line with Markers',
        description: 'Show percentage contribution over time with markers on each data point.',
      },
      {
        id: '3d_line',
        category: 'line',
        name: '3-D Line',
        description: 'Display lines as 3-D ribbon strips across a deep perspective canvas.',
        is3D: true,
      },
    ],
  },

  // 3. PIE (3 types)
  {
    id: 'pie',
    name: 'Pie',
    icon: 'PieChart',
    types: [
      {
        id: 'pie',
        category: 'pie',
        name: 'Pie',
        description: 'Show proportions of a whole when data points add up to 100%. Use for 7 or fewer categories.',
      },
      {
        id: 'doughnut',
        category: 'pie',
        name: 'Doughnut',
        description: 'Display values in ring segments. The hollow center can highlight key metrics.',
      },
      {
        id: '3d_pie',
        category: 'pie',
        name: '3-D Pie',
        description: 'Display proportional pie sectors with three-dimensional perspective extrusion.',
        is3D: true,
      },
    ],
  },

  // 4. BAR (6 types)
  {
    id: 'bar',
    name: 'Bar',
    icon: 'AlignLeft',
    types: [
      {
        id: 'bar', // alias for clustered_bar
        category: 'bar',
        name: 'Clustered Bar',
        description: 'Compare values across categories using horizontal bars. Best when category labels are long.',
      },
      {
        id: 'stacked_bar',
        category: 'bar',
        name: 'Stacked Bar',
        description: 'Compare the contribution of each value to a horizontal total across categories.',
      },
      {
        id: '100_stacked_bar',
        category: 'bar',
        name: '100% Stacked Bar',
        description: 'Compare the percentage each value contributes to horizontal totals across categories.',
      },
      {
        id: '3d_clustered_bar',
        category: 'bar',
        name: '3-D Clustered Bar',
        description: 'Horizontal clustered bars with 3-D volumetric rendering.',
        is3D: true,
      },
      {
        id: '3d_stacked_bar',
        category: 'bar',
        name: '3-D Stacked Bar',
        description: 'Horizontal stacked bars with 3-D volumetric rendering.',
        is3D: true,
      },
      {
        id: '3d_100_stacked_bar',
        category: 'bar',
        name: '3-D 100% Stacked Bar',
        description: 'Horizontal 100% stacked bars with 3-D volumetric rendering.',
        is3D: true,
      },
    ],
  },

  // 5. AREA (3 types)
  {
    id: 'area',
    name: 'Area',
    icon: 'Layers',
    types: [
      {
        id: 'area',
        category: 'area',
        name: 'Area',
        description: 'Emphasize the magnitude of change over time by filling the area beneath the line.',
      },
      {
        id: 'stacked_area',
        category: 'area',
        name: 'Stacked Area',
        description: 'Display the trend of the contribution of each value to the total filled area over time.',
      },
      {
        id: '100_stacked_area',
        category: 'area',
        name: '100% Stacked Area',
        description: 'Display the trend of the percentage that each value contributes over time.',
      },
    ],
  },

  // 6. STOCK (1 type)
  {
    id: 'stock',
    name: 'Stock',
    icon: 'Activity',
    types: [
      {
        id: 'stock_hlc',
        category: 'stock',
        name: 'High-Low-Close',
        description: 'Illustrate stock price fluctuations over time with High, Low, and Closing price intervals.',
        defaultData: STOCK_DATA,
      },
    ],
  },

  // 7. XY SCATTER (5 types)
  {
    id: 'scatter',
    name: 'X Y (Scatter)',
    icon: 'ScatterPlot',
    types: [
      {
        id: 'scatter_markers',
        category: 'scatter',
        name: 'Scatter with only Markers',
        description: 'Compare at least two sets of values or pairs of data. Display points along continuous X and Y scales.',
        defaultData: SCATTER_DATA,
      },
      {
        id: 'scatter_smooth_markers',
        category: 'scatter',
        name: 'Scatter with Smooth Lines and Markers',
        description: 'Connect scatter data points with smooth curvilinear splines and display data markers.',
        defaultData: SCATTER_DATA,
      },
      {
        id: 'scatter_smooth',
        category: 'scatter',
        name: 'Scatter with Smooth Lines',
        description: 'Connect scatter data points with smooth curvilinear splines without data markers.',
        defaultData: SCATTER_DATA,
      },
      {
        id: 'scatter_straight_markers',
        category: 'scatter',
        name: 'Scatter with Straight Lines and Markers',
        description: 'Connect scatter data points with straight line segments and display data markers.',
        defaultData: SCATTER_DATA,
      },
      {
        id: 'scatter_straight',
        category: 'scatter',
        name: 'Scatter with Straight Lines',
        description: 'Connect scatter data points with straight line segments without data markers.',
        defaultData: SCATTER_DATA,
      },
    ],
  },

  // 8. RADAR (3 types)
  {
    id: 'radar',
    name: 'Radar',
    icon: 'Compass',
    types: [
      {
        id: 'radar',
        category: 'radar',
        name: 'Radar',
        description: 'Plot data values along distinct radial axes projecting from a central origin.',
        defaultData: RADAR_DATA,
      },
      {
        id: 'radar_markers',
        category: 'radar',
        name: 'Radar with Markers',
        description: 'Plot values along radial axes with marked data points on the connecting polyline.',
        defaultData: RADAR_DATA,
      },
      {
        id: 'filled_radar',
        category: 'radar',
        name: 'Filled Radar',
        description: 'Plot values along radial axes and fill the covered area with translucent colors.',
        defaultData: RADAR_DATA,
      },
    ],
  },

  // 9. COMBO (4 types)
  {
    id: 'combo',
    name: 'Combo',
    icon: 'BarChart',
    types: [
      {
        id: 'combo_column_line',
        category: 'combo',
        name: 'Clustered Column - Line',
        description: 'Combine clustered column bars and a trend line sharing a single vertical axis scale.',
        defaultData: COMBO_DATA,
      },
      {
        id: 'combo_column_secondary_line',
        category: 'combo',
        name: 'Clustered Column - Line on Secondary Axis',
        description: 'Display columns on the primary left axis and a percentage or rate line on a secondary right axis.',
        defaultData: COMBO_DATA,
      },
      {
        id: 'combo_area_column',
        category: 'combo',
        name: 'Stacked Area - Clustered Column',
        description: 'Overlay clustered volume columns on top of a cumulative stacked background area.',
        defaultData: COMBO_DATA,
      },
      {
        id: 'combo_custom',
        category: 'combo',
        name: 'Custom Combination',
        description: 'Custom combination of different chart types for each individual data series.',
        defaultData: COMBO_DATA,
      },
    ],
  },
];

/**
 * Finds a chart type definition by its unique identifier.
 */
export function findChartType(typeId: string): ChartTypeDef | undefined {
  const norm = typeId.toLowerCase();
  for (const cat of CHART_CATEGORIES) {
    for (const t of cat.types) {
      if (t.id === norm) return t;
    }
  }
  // Handle aliases
  if (norm === 'clustered_column') return findChartType('column');
  if (norm === 'clustered_bar') return findChartType('bar');
  if (norm === 'stock') return findChartType('stock_hlc');
  if (norm === 'scatter') return findChartType('scatter_markers');
  return CHART_CATEGORIES[0].types[0];
}

/**
 * Normalizes any legacy or variant chart type string to canonical type ID.
 */
export function normalizeChartTypeId(typeId?: string): string {
  if (!typeId) return 'column';
  const norm = typeId.toLowerCase();
  if (norm === 'clustered_column') return 'column';
  if (norm === 'clustered_bar') return 'bar';
  if (norm === 'stock') return 'stock_hlc';
  if (norm === 'scatter') return 'scatter_markers';
  const found = findChartType(norm);
  return found ? found.id : 'column';
}
