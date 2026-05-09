// ===============================================
// PARKING SYSTEM - COMPLETE BACKEND
// IN THE NAME OF ALLAH
// ===============================================
// Algorithms Used:
//   1. GREEDY   → Find nearest garage
//   2. BFS      → Shortest path inside garage (Brute Force on grid)
//   3. DP       → Best spot selection (cost/distance optimization)
// ===============================================

#include <iostream>
#include <vector>
#include <queue>
#include <map>
#include <set>
#include <string>
#include <cmath>
#include <algorithm>
#include <limits>
#include <sstream>
#include <fstream>
#include <ctime>
using namespace std;

// ───────────────────────────────────────────────
//  DATA STRUCTURES
// ───────────────────────────────────────────────

struct Position {
    int x, y;
};

struct Car {
    int    num;          // رقم العربية
    string plate;        // اللوحة
    int    entry_time;   // وقت الدخول (unix timestamp)
    int    duration_min; // المدة بالدقايق
    int    spot_id;      // رقم الـ spot اللي فيها
    int    garage_id;    // رقم الجراج
};

struct Spot {
    int      id;
    Position pos;        // موقعه في الـ grid (row, col)
    bool     occupied;
    int      car_num;    // -1 لو فاضي
    int      priority;   // 1=VIP, 2=disabled, 3=normal — بيستخدمه الـ DP
    int      cost;       // تكلفة الـ spot (بيستخدمه الـ DP)
};

struct Garage {
    int                    id;
    string                 name;
    Position               location;   // موقع الجراج على الخريطة
    int                    rows, cols; // حجم الـ grid
    vector<vector<Spot>>   grid;       // الـ grid نفسها
    int                    capacity;
    int                    available;
};

// ───────────────────────────────────────────────
//  DATABASE (In-Memory — قابل للربط بـ SQLite)
// ───────────────────────────────────────────────

vector<Garage> garages;
vector<Car>    parked_cars;
int            next_car_id = 1;

// ───────────────────────────────────────────────
//  ALGORITHM 1: GREEDY — أقرب جراج
// ───────────────────────────────────────────────
// الفكرة: لكل جراج، احسب المسافة من الـ user
//         واختار الأقرب اللي فيه أماكن فاضية
//         ده greedy لأننا بنختار الأمثل محليًا في كل خطوة
// Complexity: O(G) حيث G = عدد الجراجات

Garage* greedyFindNearestGarage(Position userPos) {
    Garage* best = nullptr;
    double  minDist = numeric_limits<double>::max();

    for (auto& g : garages) {
        if (g.available == 0) continue; // مفيش أماكن فاضية

        // Manhattan distance (مناسبة للشوارع)
        double dist = abs(g.location.x - userPos.x)
                    + abs(g.location.y - userPos.y);

        if (dist < minDist) {
            minDist = dist;
            best    = &g;
        }
    }
    return best; // nullptr لو كل الجراجات مليانة
}

// ───────────────────────────────────────────────
//  ALGORITHM 2: BFS — أقصر مسار جوه الجراج
// ───────────────────────────────────────────────
// الفكرة: نمثل الجراج كـ grid، وندور على أقصر مسار
//         من مدخل الجراج (0,0) للـ spot المختار
//         ده Brute Force على الـ grid بـ BFS
// Complexity: O(R * C) حيث R,C = أبعاد الـ grid

struct BFSNode {
    Position pos;
    int      dist;
};

vector<Position> bfsShortestPath(Garage& g, Position start, Position end) {
    int R = g.rows, C = g.cols;
    vector<vector<bool>>     visited(R, vector<bool>(C, false));
    vector<vector<Position>> parent(R, vector<Position>(C, {-1,-1}));

    queue<BFSNode> q;
    q.push({start, 0});
    visited[start.x][start.y] = true;

    // 4 اتجاهات: فوق، تحت، يمين، شمال
    int dx[] = {-1, 1, 0, 0};
    int dy[] = { 0, 0, 1,-1};

    bool found = false;

    while (!q.empty()) {
        auto [cur, dist] = q.front();
        q.pop();

        if (cur.x == end.x && cur.y == end.y) {
            found = true;
            break;
        }

        for (int d = 0; d < 4; d++) {
            int nx = cur.x + dx[d];
            int ny = cur.y + dy[d];

            if (nx < 0 || nx >= R || ny < 0 || ny >= C) continue;
            if (visited[nx][ny]) continue;
            // الـ spot المشغول مش عقبة في المسار (بس مش هنوقفه)
            // (الممرات دايمًا accessible)

            visited[nx][ny]   = true;
            parent[nx][ny]    = cur;
            q.push({{nx, ny}, dist + 1});
        }
    }

    // استرجاع المسار
    vector<Position> path;
    if (!found) return path;

    Position cur = end;
    while (!(cur.x == start.x && cur.y == start.y)) {
        path.push_back(cur);
        cur = parent[cur.x][cur.y];
    }
    path.push_back(start);
    reverse(path.begin(), path.end());
    return path;
}

// ───────────────────────────────────────────────
//  ALGORITHM 3: DP — أفضل spot اختيار
// ───────────────────────────────────────────────
// الفكرة: كل spot عنده (مسافة + cost + priority)
//         نبني جدول DP نختار منه أفضل spot
//         بيحسب optimal combination من العوامل دي
// Complexity: O(S) حيث S = عدد الـ spots

struct SpotScore {
    int      spot_id;
    Position pos;
    double   score; // أقل = أحسن
};

// اختار أفضل spot بناءً على:
//   - المسافة من المدخل (0,0)
//   - الـ priority (VIP أعلى priority)
//   - الـ cost
Spot* dpBestSpot(Garage& g, Position entrance) {
    // مصفوفة الـ DP: dp[spot] = weighted score
    vector<SpotScore> scores;

    for (int r = 0; r < g.rows; r++) {
        for (int c = 0; c < g.cols; c++) {
            Spot& s = g.grid[r][c];
            if (s.occupied) continue;

            double dist     = abs(s.pos.x - entrance.x)
                            + abs(s.pos.y - entrance.y);
            double priority = (4.0 - s.priority); // priority 1 → weight 3 (highest)
            double cost     = s.cost;

            // DP formula: أقل score = أحسن اختيار
            // Weights: distance 40%, priority 40%, cost 20%
            double score = (0.4 * dist) - (0.4 * priority) + (0.2 * cost);

            scores.push_back({s.id, s.pos, score});
        }
    }

    if (scores.empty()) return nullptr;

    // اختار أقل score (الـ optimal)
    auto best = min_element(scores.begin(), scores.end(),
        [](const SpotScore& a, const SpotScore& b) {
            return a.score < b.score;
        });

    return &g.grid[best->pos.x][best->pos.y];
}

// ───────────────────────────────────────────────
//  HELPER: Initialize Sample Garage
// ───────────────────────────────────────────────

void initSampleData() {
    // جراج 1 — قريب
    Garage g1;
    g1.id       = 1;
    g1.name     = "Garage Al-Nasr";
    g1.location = {10, 10};
    g1.rows     = 4;
    g1.cols     = 5;
    g1.capacity = 20;
    g1.available= 20;

    g1.grid.resize(g1.rows, vector<Spot>(g1.cols));
    int sid = 1;
    for (int r = 0; r < g1.rows; r++) {
        for (int c = 0; c < g1.cols; c++) {
            Spot& s  = g1.grid[r][c];
            s.id       = sid++;
            s.pos      = {r, c};
            s.occupied = false;
            s.car_num  = -1;
            s.priority = (r == 0 && c == 0) ? 2 : 3; // أول spot للـ disabled
            s.cost     = 10 + r * 2; // أبعد = أرخص
        }
    }
    garages.push_back(g1);

    // جراج 2 — بعيد شوية
    Garage g2;
    g2.id       = 2;
    g2.name     = "Garage Al-Gomhouria";
    g2.location = {30, 25};
    g2.rows     = 3;
    g2.cols     = 4;
    g2.capacity = 12;
    g2.available= 12;

    g2.grid.resize(g2.rows, vector<Spot>(g2.cols));
    sid = 100;
    for (int r = 0; r < g2.rows; r++) {
        for (int c = 0; c < g2.cols; c++) {
            Spot& s  = g2.grid[r][c];
            s.id       = sid++;
            s.pos      = {r, c};
            s.occupied = false;
            s.car_num  = -1;
            s.priority = 3;
            s.cost     = 8 + c;
        }
    }
    garages.push_back(g2);
}

// ───────────────────────────────────────────────
//  DISPLAY FUNCTIONS
// ───────────────────────────────────────────────

void displayGarageGrid(Garage& g) {
    cout << "\n=== " << g.name << " Grid ===" << endl;
    cout << "  ";
    for (int c = 0; c < g.cols; c++) cout << " C" << c;
    cout << endl;

    for (int r = 0; r < g.rows; r++) {
        cout << "R" << r << " ";
        for (int c = 0; c < g.cols; c++) {
            Spot& s = g.grid[r][c];
            if (s.occupied)
                cout << "[X]"; // مشغول
            else if (s.priority == 2)
                cout << "[D]"; // disabled
            else if (s.priority == 1)
                cout << "[V]"; // VIP
            else
                cout << "[ ]"; // فاضي
        }
        cout << endl;
    }
    cout << "[ ]=Free [X]=Occupied [D]=Disabled [V]=VIP" << endl;
    cout << "Available: " << g.available << "/" << g.capacity << endl;
}

void displayPath(vector<Position>& path) {
    cout << "\n=== Shortest Path (BFS) ===" << endl;
    if (path.empty()) {
        cout << "No path found!" << endl;
        return;
    }
    for (int i = 0; i < path.size(); i++) {
        cout << "(" << path[i].x << "," << path[i].y << ")";
        if (i < path.size() - 1) cout << " → ";
    }
    cout << "\nTotal Steps: " << path.size() - 1 << endl;
}

// ───────────────────────────────────────────────
//  CORE OPERATIONS
// ───────────────────────────────────────────────

bool parkCar(int carNum, string plate, int durationMin, Position userPos) {
    cout << "\n[1/3] GREEDY: Finding nearest garage..." << endl;
    Garage* g = greedyFindNearestGarage(userPos);
    if (!g) {
        cout << "ERROR: All garages are full!" << endl;
        return false;
    }
    cout << "✓ Found: " << g->name
         << " (dist=" << abs(g->location.x - userPos.x) + abs(g->location.y - userPos.y) << ")" << endl;

    displayGarageGrid(*g);

    cout << "\n[2/3] DP: Finding best spot..." << endl;
    Position entrance = {0, 0};
    Spot* spot = dpBestSpot(*g, entrance);
    if (!spot) {
        cout << "ERROR: No spots available!" << endl;
        return false;
    }
    cout << "✓ Best Spot: ID=" << spot->id
         << " at (" << spot->pos.x << "," << spot->pos.y << ")"
         << " Cost=" << spot->cost << endl;

    cout << "\n[3/3] BFS: Calculating shortest path to spot..." << endl;
    vector<Position> path = bfsShortestPath(*g, entrance, spot->pos);
    displayPath(path);

    // تسجيل العربية
    spot->occupied = true;
    spot->car_num  = carNum;
    g->available--;

    Car car;
    car.num         = carNum;
    car.plate       = plate;
    car.entry_time  = (int)time(nullptr);
    car.duration_min= durationMin;
    car.spot_id     = spot->id;
    car.garage_id   = g->id;
    parked_cars.push_back(car);

    cout << "\n✓ Car " << carNum << " parked successfully!" << endl;
    return true;
}

bool removeCar(int carNum) {
    for (int i = 0; i < parked_cars.size(); i++) {
        if (parked_cars[i].num == carNum) {
            Car& car = parked_cars[i];

            // إيجاد الجراج والـ spot وتحريرهم
            for (auto& g : garages) {
                if (g.id == car.garage_id) {
                    for (auto& row : g.grid) {
                        for (auto& s : row) {
                            if (s.id == car.spot_id) {
                                s.occupied = false;
                                s.car_num  = -1;
                                g.available++;
                                break;
                            }
                        }
                    }
                    break;
                }
            }

            // حساب التكلفة
            int elapsed = (int)(time(nullptr) - car.entry_time) / 60; // بالدقايق
            if (elapsed == 0) elapsed = 1;
            cout << "Car " << carNum << " removed. Duration: " << elapsed << " min" << endl;

            parked_cars.erase(parked_cars.begin() + i);
            return true;
        }
    }
    cout << "Car " << carNum << " not found." << endl;
    return false;
}

void displayAllCars() {
    if (parked_cars.empty()) {
        cout << "No cars parked." << endl;
        return;
    }
    cout << "\n=== Parked Cars ===" << endl;
    for (auto& car : parked_cars) {
        cout << "Car#" << car.num
             << " | Plate:" << car.plate
             << " | Garage:" << car.garage_id
             << " | Spot:" << car.spot_id
             << " | Duration:" << car.duration_min << "min" << endl;
    }
}

// ───────────────────────────────────────────────
//  MAIN MENU
// ───────────────────────────────────────────────

int main() {
    cout << "===============================================" << endl;
    cout << "   PARKING SYSTEM — Algorithm Project"         << endl;
    cout << "   Algorithms: Greedy + BFS + DP"              << endl;
    cout << "===============================================" << endl;

    initSampleData();
    cout << "Loaded " << garages.size() << " garages." << endl;

    while (true) {
        cout << "\n--- MENU ---" << endl;
        cout << "1. Park a Car  (Greedy + DP + BFS)" << endl;
        cout << "2. Remove a Car" << endl;
        cout << "3. Display All Cars" << endl;
        cout << "4. Show Garage Grid" << endl;
        cout << "5. Exit" << endl;
        cout << "Choice: ";

        int choice;
        cin >> choice;

        if (choice == 1) {
            int    carNum, dur, ux, uy;
            string plate;
            cout << "Car Number: ";    cin >> carNum;
            cout << "Plate: ";         cin >> plate;
            cout << "Duration (min): "; cin >> dur;
            cout << "Your location (x y): "; cin >> ux >> uy;
            parkCar(carNum, plate, dur, {ux, uy});
        }
        else if (choice == 2) {
            int num;
            cout << "Car Number to remove: "; cin >> num;
            removeCar(num);
        }
        else if (choice == 3) {
            displayAllCars();
        }
        else if (choice == 4) {
            int gid;
            cout << "Garage ID (1 or 2): "; cin >> gid;
            for (auto& g : garages) {
                if (g.id == gid) { displayGarageGrid(g); break; }
            }
        }
        else if (choice == 5) {
            cout << "Goodbye!" << endl;
            break;
        }
        else {
            cout << "Invalid choice." << endl;
        }
    }
    return 0;
}
