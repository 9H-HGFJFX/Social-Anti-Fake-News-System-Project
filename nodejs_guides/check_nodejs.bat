@echo off

echo ====================================================
echo 正在检查Node.js安装状态...
echo ====================================================

node -v >nul 2>nul
if %errorlevel% equ 0 (
    echo 恭喜！Node.js已安装。
    node -v
    npm -v
    echo.
    echo 您现在可以开始开发社交反假新闻系统了！
) else (
    echo 错误：未检测到Node.js！
    echo.
    echo 请按照以下步骤安装Node.js：
    echo 1. 打开浏览器访问：https://nodejs.org/zh-cn/
    echo 2. 下载并安装LTS版本
    echo 3. 安装完成后重启电脑
    echo 4. 再次运行此脚本检查
)

echo ====================================================
echo 按任意键退出...
echo ====================================================
pause >nul