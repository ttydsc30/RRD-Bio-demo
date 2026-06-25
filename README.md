# Biomedical Resource Discovery Demo

这是一个用于展示生物医学资源检索与浏览能力的网站 demo。项目包含：

- `frontend/`：Next.js 前端应用
- `backend/`：FastAPI 后端 API
- `data/resources.csv`：初始化演示数据
- `docker-compose.yml`：本地一键启动配置

推荐部署方式：全部部署在 Render，包括一个 PostgreSQL 数据库、一个 FastAPI 后端服务、一个 Next.js 前端服务。

## 本地运行

在项目根目录执行：

```bash
docker compose up --build
```

本地访问地址：

- 前端：http://localhost:3000
- 后端健康检查：http://localhost:8000/api/health

如果不使用 Docker，也可以分别启动：

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

```bash
cd frontend
npm install
npm run dev
```

## 部署前准备

1. 将本目录内容推送到 GitHub 仓库。
2. 注册并登录 Render：https://render.com
3. 在 Render 中连接你的 GitHub 账号。

建议部署顺序：

1. 创建 Render PostgreSQL 数据库
2. 创建后端 Web Service
3. 创建前端 Web Service
4. 把后端公开地址填入前端环境变量

## 1. 创建 PostgreSQL 数据库

在 Render Dashboard 中选择：

```text
New -> PostgreSQL
```

建议配置：

```text
Name: rrd-bio-db
Region: 与后端服务保持一致
Plan: demo 可以先选 Free 或最低可用套餐
```

创建完成后，在数据库页面复制 `Internal Database URL` 或 `External Database URL`。

后端服务和数据库都在 Render 上时，优先使用 `Internal Database URL`。

## 2. 部署后端 FastAPI 服务

在 Render Dashboard 中选择：

```text
New -> Web Service
```

连接 GitHub 仓库后，填写：

```text
Name: rrd-bio-api
Runtime: Python 3
Root Directory: 留空
Build Command: pip install -r backend/requirements.txt
Start Command: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

添加环境变量：

```text
DATABASE_URL=<Render PostgreSQL 的 Internal Database URL>
SEED_CSV_PATH=data/resources.csv
PYTHON_VERSION=3.11.11
```

说明：

- 后端启动时会自动建表。
- 如果 `data/resources.csv` 存在，后端启动时会自动导入 seed 数据。
- `DATABASE_URL` 可以使用 Render 提供的 `postgresql://...` 连接串，代码会自动转换为 `psycopg` 驱动格式。

部署完成后，打开：

```text
https://你的后端服务名.onrender.com/api/health
```

看到下面结果即表示后端正常：

```json
{"status":"ok"}
```

## 3. 部署前端 Next.js 服务

在 Render Dashboard 中再次选择：

```text
New -> Web Service
```

连接同一个 GitHub 仓库，填写：

```text
Name: rrd-bio-web
Runtime: Node
Root Directory: frontend
Build Command: npm install && npm run build
Start Command: npm run start -- -p $PORT
```

添加环境变量：

```text
NEXT_PUBLIC_API_BASE_URL=https://你的后端服务名.onrender.com/api
NODE_VERSION=22
```

注意：`NEXT_PUBLIC_API_BASE_URL` 必须使用后端的公开 URL，不能使用 Render 内网地址，因为浏览器也需要访问这个 API。

部署完成后，打开前端 Render URL：

```text
https://你的前端服务名.onrender.com
```

## 4. 上线后检查

依次检查：

- 首页可以打开
- 资源列表页可以加载数据
- 搜索可以返回结果
- 资源详情页可以打开
- 统计页可以显示汇总数据
- 后端健康检查 `/api/health` 返回 `{"status":"ok"}`

如果前端页面打开但没有数据，优先检查：

1. 前端服务中的 `NEXT_PUBLIC_API_BASE_URL` 是否是后端公开地址，并且末尾包含 `/api`
2. 后端服务是否部署成功
3. 后端日志中是否有数据库连接错误
4. Render 数据库是否仍然可用

## 常见问题

### 前端显示空数据或 API request failed

通常是 `NEXT_PUBLIC_API_BASE_URL` 配错。正确示例：

```text
NEXT_PUBLIC_API_BASE_URL=https://rrd-bio-api.onrender.com/api
```

修改环境变量后，需要重新部署前端服务。

### 后端启动时报数据库连接错误

检查后端环境变量：

```text
DATABASE_URL=<Render PostgreSQL URL>
```

如果后端和数据库都在 Render，优先使用数据库的 `Internal Database URL`。

### 后端没有导入数据

检查：

```text
SEED_CSV_PATH=data/resources.csv
```

并确认仓库中存在：

```text
data/resources.csv
```

后端每次启动都会检查 seed 文件并执行导入逻辑。

### Render 免费服务冷启动

如果使用 Render Free Plan，服务长时间无人访问后可能休眠。第一次打开网站时，前端或后端可能需要等待几十秒。

## 目录结构

```text
.
├── backend/
│   ├── app/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── data/
│   └── resources.csv
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── Dockerfile
│   ├── package.json
│   └── next.config.js
├── docker-compose.yml
├── .env.example
└── README.md
```

## 需要分享给别人时

部署完成后，只需要分享前端地址：

```text
https://你的前端服务名.onrender.com
```

后端地址一般不需要单独分享，但可以保留用于健康检查和排查问题。
