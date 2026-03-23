# AgriMap Pro

AgriMap Pro is a web application designed to help farmers and agricultural professionals optimize their farmland. Users can draw field boundaries on an interactive map, generate custom planting grids, and instantly calculate areas to maximize crop efficiency.

## High-Level Architecture

The application is built on a modern web stack, leveraging Next.js for the core logic and Leaflet for interactive mapping.

```
+------------------------------------------------------------------------------------------------------------------+
|                                           High-Level Architecture                                                |
+------------------------------------------------------------------------------------------------------------------+
|            Frontend (Client - User's Browser)                                                                    |
+------------------------------------------------------------------------------------------------------------------+
|                                                                                                                  |
|      +-------------------------------------------+                                                               |
|      |    AgriMapPage (Main Component - State)   |                                                               |
|      |      - Manages polygon, grid, points      |                                                               |
|      +-----------------/----------\--------------+                                                               |
|                       /            \                                                                             |
|  (State Props & Callbacks)          (State Props)                                                                |
|                     /                \                                                                           |
|                    v                  v                                                                          |
| +--------------------------------+  +--------------------------------+                                           |
| |   SidePanel (Right Sidebar)    |  | MapContainer (Interactive Map) |                                           |
| |                                |  |                                |                                           |
| |  - Farmland Definition         |  |  +--------------------------+  |   (User draws/edits polygon)              |
| |  - Grid Layout Controls        |  |  |      Leaflet (Map)       |-------------------------------------------->|
| |  - Location Search             |  |  | - Polygon, Markers, Grid |<------------------------------------------(State Update)
| |  - Area Calculation Display    |  |  +--------------------------+  |                                           |
| |  - Data Export (CSV/GeoJSON)   |  |                                |                                           |
| |                                |  +--------------------------------+                                           |
| +--------------------------------+                                                                               |
|                                                                                                                  |
+------------------------------------------------------------------------------------------------------------------+
```

## Key Features

- **Interactive Farmland Mapping**: Draw and edit polygonal boundaries for your fields directly on the map.
- **Dynamic Area Calculation**: Instantly see the calculated area of your defined farmland in acres, hectares, or square meters.
- **Customizable Planting Grids**:
    - Generate standard or zig-zag grid patterns.
    - Adjust row and plant spacing with fine-grained controls (0.1m precision).
    - Rotate the entire grid to match field orientation.
- **Coordinate Search**: Quickly navigate the map by entering specific latitude and longitude coordinates.
- **Data Export**: Download your generated planting points as a CSV file or the entire farmland layout (polygon + points) as a GeoJSON file.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/)
- **UI Library**: [React](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Mapping**: [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/)

## Getting Started

Follow these instructions to set up and run the project on your local machine.

### Prerequisites

- [Node.js](https://nodejs.org/en) (v20 or later recommended)
- npm (comes with Node.js)

### Installation & Setup

1.  **Clone the repository** (if not already in a project environment):
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

### Running the Application

1.  **Start the development server**:
    ```bash
    npm run dev
    ```

2.  **Open the application**:
    Open your web browser and navigate to [http://localhost:9002](http://localhost:9002).