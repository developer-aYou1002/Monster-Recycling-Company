//go:build windows

// Windows launcher for the offline edition. No server or installer required.
package main

import (
	"bytes"
	_ "embed"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

//go:embed 怪物回收公司.html
var game []byte

func message(text string) {
	title, _ := syscall.UTF16PtrFromString("怪物回收公司")
	body, _ := syscall.UTF16PtrFromString(text)
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(body)), uintptr(unsafe.Pointer(title)), 0x10)
}

// Keep the same file URL across upgrades so the browser retains localStorage.
func install(path string) error {
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0700); err != nil {
		return err
	}
	if old, err := os.ReadFile(path); err == nil && bytes.Equal(old, game) {
		return nil
	}
	f, err := os.CreateTemp(dir, "mrc-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	_, err = f.Write(game)
	closeErr := f.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(f.Name(), path)
}

func main() {
	base, err := os.UserCacheDir()
	if err != nil {
		message("无法定位本地应用数据目录。")
		return
	}
	path := filepath.Join(base, "MonsterRecyclingCompany", "game.html")
	if err = install(path); err != nil {
		message("无法写入游戏文件，请检查可用空间和文件夹权限。\n" + err.Error())
		return
	}
	page := (&url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(path)}).String()
	for _, app := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`} {
		for _, key := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
			root := os.Getenv(key)
			if !filepath.IsAbs(root) {
				continue
			}
			exe := filepath.Join(root, app)
			if _, err = os.Stat(exe); err != nil {
				continue
			}
			cmd := exec.Command(exe, "--app="+page, "--window-size=1280,760")
			if cmd.Start() == nil {
				return
			}
		}
	}
	// Fall back to the user's registered browser for nonstandard installations.
	verb, _ := syscall.UTF16PtrFromString("open")
	uri, _ := syscall.UTF16PtrFromString(page)
	status, _, _ := syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW").Call(0, uintptr(unsafe.Pointer(verb)), uintptr(unsafe.Pointer(uri)), 0, 0, 1)
	if status <= 32 {
		message("未能打开游戏，请安装 Microsoft Edge 或 Google Chrome 后重试。")
	}
}
