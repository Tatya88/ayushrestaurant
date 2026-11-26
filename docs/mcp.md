# Model Context Protocol (MCP) Server Integration

**Project**: EBIZ RestaurantOS  
**Document**: `mcp.md`  
**Standard**: MCP v1.0 Model Context Interface

---

## 1. Overview & Capabilities

EBIZ RestaurantOS exposes an MCP server interface allowing AI agents to query restaurant state, trigger operational workflows, and generate business intelligence reports within permission boundaries.

```mermaid
flowchart LR
    Agent["AI Assistant / Automation Agent"] <-->|JSON-RPC 2.0 (stdio / SSE)| MCP["RestaurantOS MCP Server"]
    MCP <-->|NestJS Service Client| Core["EBIZ API Backend"]
```

---

## 2. Exposed MCP Tools

### `get_live_branch_status`
- **Description**: Returns live occupancy, count of active tables, pending KOT count, and day-to-date gross sales for a branch.
- **Parameters**:
  - `branchId` (string, required): Outlet UUID or branch code (`pune`, `mumbai`, `nashik`).
- **Response**: `{ activeTables: 12, openKots: 5, grossSales: 85420, activeWaiters: 4 }`

### `fire_kitchen_ticket`
- **Description**: Submits an incremental KOT ticket to the kitchen queue for an active table.
- **Parameters**:
  - `orderId` (string, required): Active order UUID.
  - `items` (array, required): Array of `{ menuItemId, quantity, notes }`.

### `settle_table_bill`
- **Description**: Executes bill settlement and releases table occupancy.
- **Parameters**:
  - `orderId` (string, required): Target order UUID.
  - `paymentMethod` (enum, required): `CASH`, `UPI`, `CARD`, `SPLIT`.
  - `discountPercent` (number, optional): Discretionary percentage (0–15).

---

## 3. Exposed MCP Resources

- `restaurantos://branches/list`: Returns authorized branches for the signed-in tenant.
- `restaurantos://reports/daily-settlement`: Dynamic Markdown report detailing today's tender distribution and cashier variances.
- `restaurantos://kds/live-queue`: Streaming JSON array of active kitchen tickets awaiting preparation or pickup.

---

## 4. MCP Server Configuration

To register in Antigravity or Claude Desktop:
```json
{
  "mcpServers": {
    "restaurantos": {
      "command": "node",
      "args": ["services/api/dist/mcp/server.js"],
      "env": {
        "DATABASE_URL": "postgresql://ebizdev:<your-postgres-password>@localhost:5433/ebiz_restaurantos?schema=public",
        "JWT_SECRET": "your-development-jwt-secret"
      }
    }
  }
}
```
