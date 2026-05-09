/**
 * Simple Dijkstra's Algorithm implementation for indoor garage routing.
 */

export interface Node {
  id: string;
  x: number; // SVG coordinate
  y: number; // SVG coordinate
}

export interface Edge {
  from: string;
  to: string;
  weight: number;
}

export class GarageGraph {
  nodes: Map<string, Node> = new Map();
  adjacencyList: Map<string, { node: string; weight: number }[]> = new Map();

  addNode(node: Node) {
    this.nodes.set(node.id, node);
    this.adjacencyList.set(node.id, []);
  }

  addEdge(from: string, to: string, weight: number) {
    this.adjacencyList.get(from)?.push({ node: to, weight });
    this.adjacencyList.get(to)?.push({ node: from, weight }); // Bi-directional lanes
  }

  findShortestPath(startId: string, endId: string): string[] | null {
    const endNode = this.nodes.get(endId);
    if (!endNode) return null;

    const distances: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const nodes = new Set<string>();

    // A* Heuristic: Euclidean distance to end node
    const h = (nodeId: string) => {
      const node = this.nodes.get(nodeId);
      if (!node) return 0;
      return Math.sqrt(Math.pow(node.x - endNode.x, 2) + Math.pow(node.y - endNode.y, 2));
    };

    for (const nodeId of this.nodes.keys()) {
      distances[nodeId] = nodeId === startId ? 0 : Infinity;
      previous[nodeId] = null;
      nodes.add(nodeId);
    }

    while (nodes.size > 0) {
      let closestNodeId: string | null = null;
      for (const nodeId of nodes) {
        if (closestNodeId === null || (distances[nodeId] + h(nodeId)) < (distances[closestNodeId] + h(closestNodeId))) {
          closestNodeId = nodeId;
        }
      }

      if (closestNodeId === null || distances[closestNodeId] === Infinity) break;
      if (closestNodeId === endId) {
        const path: string[] = [];
        let curr: string | null = endId;
        while (curr !== null) {
          path.unshift(curr);
          curr = previous[curr];
        }
        return path;
      }

      nodes.delete(closestNodeId);

      for (const neighbor of this.adjacencyList.get(closestNodeId) || []) {
        const alt = distances[closestNodeId] + neighbor.weight;
        if (alt < distances[neighbor.node]) {
          distances[neighbor.node] = alt;
          previous[neighbor.node] = closestNodeId;
        }
      }
    }

    return null;
  }

  getNode(id: string): Node | undefined {
    return this.nodes.get(id);
  }

  getDistance(nodeId1: string, nodeId2: string): number {
    const n1 = this.nodes.get(nodeId1);
    const n2 = this.nodes.get(nodeId2);
    if (!n1 || !n2) return 0;
    // Mock 1 unit = 0.5 meters
    return Math.sqrt(Math.pow(n1.x - n2.x, 2) + Math.pow(n1.y - n2.y, 2)) * 0.5;
  }

  getInstruction(currentId: string, nextId: string, afterNextId?: string): { text: string, distance: number } {
    const current = this.nodes.get(currentId);
    const next = this.nodes.get(nextId);
    if (!current || !next) return { text: "Follow the path", distance: 0 };

    const dist = Math.round(this.getDistance(currentId, nextId));
    if (!afterNextId) return { text: "Arriving at spot", distance: dist };

    const afterNext = this.nodes.get(afterNextId);
    if (!afterNext) return { text: "Continue straight", distance: dist };

    // Vector 1: Current to Next
    const v1x = next.x - current.x;
    const v1y = next.y - current.y;

    // Vector 2: Next to AfterNext
    const v2x = afterNext.x - next.x;
    const v2y = afterNext.y - next.y;

    // Cross product to determine turn
    const crossProduct = v1x * v2y - v1y * v2x;
    const dotProduct = v1x * v2x + v1y * v2y;
    const mag1 = Math.sqrt(v1x * v1x + v1y * v1y);
    const mag2 = Math.sqrt(v2x * v2x + v2y * v2y);
    const cosTheta = dotProduct / (mag1 * mag2);

    let text = "Go straight";
    if (cosTheta < 0.9) {
       text = crossProduct > 0 ? "Turn Right" : "Turn Left";
    }

    return { text, distance: dist };
  }
}

// Pre-defined garage layout for Sector 7G Floor 02
export const SECTOR_7G_GRAPH = new GarageGraph();

// --- 1. MAIN DRIVING ARTERIES ---
// Left artery (Entry side)
for (let y = 150; y <= 600; y += 50) {
  SECTOR_7G_GRAPH.addNode({ id: `left_${y}`, x: 50, y });
  if (y > 150) {
    SECTOR_7G_GRAPH.addEdge(`left_${y - 50}`, `left_${y}`, 50);
  }
}

// Right artery
for (let y = 150; y <= 600; y += 50) {
  SECTOR_7G_GRAPH.addNode({ id: `right_${y}`, x: 850, y });
  if (y > 150) {
    SECTOR_7G_GRAPH.addEdge(`right_${y - 50}`, `right_${y}`, 50);
  }
}

// Top and Bottom lanes to complete the loop
SECTOR_7G_GRAPH.addEdge("left_150", "right_150", 800);
SECTOR_7G_GRAPH.addEdge("left_600", "right_600", 800);

// Entry point alias
SECTOR_7G_GRAPH.addNode({ id: "entry", x: 50, y: 150 });
SECTOR_7G_GRAPH.addEdge("entry", "left_150", 0);


// --- 2. PARKING SPOTS & ACCESS LANES ---
for (let i = 1; i <= 59; i++) {
  let x = 0, y = 0, laneX = 0, laneY = 0;
  
  if (i <= 6) {
    // Top Row (S-1 to S-6)
    x = 200 + (i - 1) * 56 + 24; 
    y = 70;
    laneX = x; laneY = 150; // Connects down to top main lane
  } else if (i <= 17) {
    // Mid Block Top (S-7 to S-17)
    x = 150 + (i - 7) * 56 + 24; 
    y = 290;
    laneX = x; laneY = 350; // Connects down to middle horizontal lane
  } else if (i <= 28) {
    // Mid Block Bot (S-18 to S-28)
    x = 150 + (i - 18) * 56 + 24; 
    y = 410;
    laneX = x; laneY = 350; // Connects up to middle horizontal lane
  } else if (i <= 39) {
    // Bot Block Top (S-29 to S-39)
    x = 150 + (i - 29) * 56 + 24; 
    y = 490;
    laneX = x; laneY = 550; // Connects down to bottom horizontal lane
  } else if (i <= 50) {
    // Bot Block Bot (S-40 to S-50)
    x = 150 + (i - 40) * 56 + 24; 
    y = 610;
    laneX = x; laneY = 550; // Connects up to bottom horizontal lane
  } else {
    // Right Col (S-51 to S-59)
    x = 920; 
    y = 180 + (i - 51) * 56 + 24;
    laneX = 850; laneY = y; // Direct horizontal connection to the right artery
  }

  const spotId = `S-${i}`;
  SECTOR_7G_GRAPH.addNode({ id: spotId, x, y });
  
  if (i <= 50) {
    // Create an intersection node on the access lane for 90-degree turns
    const laneNodeId = `lane_${spotId}`;
    SECTOR_7G_GRAPH.addNode({ id: laneNodeId, x: laneX, y: laneY });
    SECTOR_7G_GRAPH.addEdge(spotId, laneNodeId, Math.abs(y - laneY));
    
    // Connect lane node to the left and right arteries
    // The mid block lane is at 350, so nearest multiple of 50 is 350.
    // The bot block lane is at 550, nearest multiple is 550.
    const nearestArteryY = Math.round(laneY / 50) * 50;
    SECTOR_7G_GRAPH.addEdge(laneNodeId, `left_${nearestArteryY}`, Math.abs(laneX - 50));
    SECTOR_7G_GRAPH.addEdge(laneNodeId, `right_${nearestArteryY}`, Math.abs(850 - laneX));
  } else {
    // Right column spots directly connect to the right artery
    const nearestArteryY = Math.round(laneY / 50) * 50;
    
    // Make sure we have a node at exactly the spot's Y coordinate on the right artery to avoid diagonals
    const laneNodeId = `lane_${spotId}`;
    SECTOR_7G_GRAPH.addNode({ id: laneNodeId, x: 850, y: laneY });
    SECTOR_7G_GRAPH.addEdge(spotId, laneNodeId, Math.abs(x - 850));
    SECTOR_7G_GRAPH.addEdge(laneNodeId, `right_${nearestArteryY}`, Math.abs(laneY - nearestArteryY));
  }
}
