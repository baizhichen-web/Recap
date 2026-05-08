use std::path::PathBuf;
use std::fs::{self, File};
use std::io::{Read, Write};
use std::sync::Mutex;
use serde::{Deserialize, Serialize};
use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, WebviewWindowBuilder,
};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Book {
    pub id: String,
    pub title: String,
    pub author: String,
    pub cover_image: Option<String>,
    pub description: Option<String>,
    pub tags: Vec<String>,
    pub reading_status: String,
    pub notes: Option<String>,
    pub file_path: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct KnowledgeCard {
    pub id: String,
    pub book_id: String,
    pub book_title: Option<String>,
    pub card_type: String,
    pub front: String,
    pub back: String,
    pub reflection: Option<String>,
    pub tags: Vec<String>,
    pub mastered: bool,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AppData {
    pub books: Vec<Book>,
    pub cards: Vec<KnowledgeCard>,
    pub settings: AppSettings,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AppSettings {
    pub books_directory: Option<String>,
    pub knowledge_base_directory: Option<String>,
    pub auto_save: bool,
}

impl Default for AppData {
    fn default() -> Self {
        Self {
            books: vec![],
            cards: vec![],
            settings: AppSettings {
                books_directory: None,
                knowledge_base_directory: None,
                auto_save: true,
            }
        }
    }
}

fn get_data_dir() -> Result<PathBuf, String> {
    let mut data_dir = dirs::home_dir().ok_or_else(|| "无法找到用户目录".to_string())?;
    data_dir.push(".recap");
    
    if !data_dir.exists() {
        fs::create_dir_all(&data_dir).map_err(|e| format!("创建数据目录失败: {}", e))?;
    }
    
    Ok(data_dir)
}

fn load_data() -> Result<AppData, String> {
    let data_dir = get_data_dir()?;
    let data_file = data_dir.join("data.json");
    
    if data_file.exists() {
        let mut file = File::open(&data_file).map_err(|e| format!("打开数据文件失败: {}", e))?;
        let mut content = String::new();
        file.read_to_string(&mut content).map_err(|e| format!("读取数据文件失败: {}", e))?;
        let data: AppData = serde_json::from_str(&content).map_err(|e| format!("解析数据文件失败: {}", e))?;
        Ok(data)
    } else {
        let mut sample_data = AppData::default();
        
        let sample_books = vec![
            Book {
                id: "1".to_string(),
                title: "设计心理学".to_string(),
                author: "唐纳德·诺曼".to_string(),
                cover_image: None,
                description: Some("探讨日常生活中的设计问题，揭示认知心理学在设计中的应用".to_string()),
                tags: vec!["设计".to_string(), "用户体验".to_string(), "心理学".to_string()],
                reading_status: "completed".to_string(),
                notes: None,
                file_path: None,
                created_at: "2026-01-15T10:00:00.000Z".to_string(),
                updated_at: "2026-01-15T10:00:00.000Z".to_string(),
            },
            Book {
                id: "2".to_string(),
                title: "思考，快与慢".to_string(),
                author: "丹尼尔·卡尼曼".to_string(),
                cover_image: None,
                description: Some("诺贝尔经济学奖得主揭示人类思维的两套系统".to_string()),
                tags: vec!["心理学".to_string(), "认知科学".to_string(), "决策".to_string()],
                reading_status: "reading".to_string(),
                notes: None,
                file_path: None,
                created_at: "2026-02-20T10:00:00.000Z".to_string(),
                updated_at: "2026-02-20T10:00:00.000Z".to_string(),
            },
        ];
        
        let sample_cards = vec![
            KnowledgeCard {
                id: "1".to_string(),
                book_id: "1".to_string(),
                book_title: Some("设计心理学".to_string()),
                card_type: "flashcard".to_string(),
                front: "什么是「示能」(Affordance)?".to_string(),
                back: "示能是指物品的属性与使用者能力之间的关系。一个好的设计应该让用户一眼就能看出如何使用它，而不需要说明书。".to_string(),
                reflection: None,
                tags: vec!["设计心理学".to_string(), "核心概念".to_string()],
                mastered: false,
                created_at: "2026-01-16T10:00:00.000Z".to_string(),
                updated_at: "2026-01-16T10:00:00.000Z".to_string(),
            },
            KnowledgeCard {
                id: "2".to_string(),
                book_id: "1".to_string(),
                book_title: Some("设计心理学".to_string()),
                card_type: "flashcard".to_string(),
                front: "什么是「映射」(Mapping)？".to_string(),
                back: "映射是指控制与效果之间的关系。好的映射应该自然、直观，让用户能够轻松理解控制操作会产生什么效果。".to_string(),
                reflection: None,
                tags: vec!["设计心理学".to_string(), "核心概念".to_string()],
                mastered: false,
                created_at: "2026-01-17T10:00:00.000Z".to_string(),
                updated_at: "2026-01-17T10:00:00.000Z".to_string(),
            },
            KnowledgeCard {
                id: "3".to_string(),
                book_id: "2".to_string(),
                book_title: Some("思考，快与慢".to_string()),
                card_type: "flashcard".to_string(),
                front: "系统1和系统2分别是什么？".to_string(),
                back: "系统1是快速、自动、无意识的思维模式；系统2是缓慢、刻意、有意识的思维模式。大多数情况下我们依赖系统1，但重要决策需要系统2的参与。".to_string(),
                reflection: None,
                tags: vec!["认知科学".to_string(), "核心概念".to_string()],
                mastered: false,
                created_at: "2026-02-21T10:00:00.000Z".to_string(),
                updated_at: "2026-02-21T10:00:00.000Z".to_string(),
            },
        ];
        
        sample_data.books = sample_books;
        sample_data.cards = sample_cards;
        
        save_data(&sample_data)?;
        Ok(sample_data)
    }
}

fn save_data(data: &AppData) -> Result<(), String> {
    let data_dir = get_data_dir()?;
    let data_file = data_dir.join("data.json");
    
    let content = serde_json::to_string_pretty(data).map_err(|e| format!("序列化数据失败: {}", e))?;
    
    let mut file = File::create(&data_file).map_err(|e| format!("创建数据文件失败: {}", e))?;
    file.write_all(content.as_bytes()).map_err(|e| format!("写入数据文件失败: {}", e))?;
    
    Ok(())
}

#[tauri::command]
async fn get_books() -> Result<Vec<Book>, String> {
    let data = load_data()?;
    Ok(data.books)
}

#[tauri::command]
async fn add_book(book: Book) -> Result<Book, String> {
    let mut data = load_data()?;
    
    let new_book = Book {
        id: uuid::Uuid::new_v4().to_string(),
        created_at: chrono::Utc::now().to_rfc3339(),
        updated_at: chrono::Utc::now().to_rfc3339(),
        ..book
    };
    
    data.books.push(new_book.clone());
    save_data(&data)?;
    
    Ok(new_book)
}

#[tauri::command]
async fn update_book(book_id: String, updates: Book) -> Result<Book, String> {
    let mut data = load_data()?;
    
    let index = data.books.iter().position(|b| b.id == book_id)
        .ok_or_else(|| "书籍不存在".to_string())?;
    
    let updated_book = Book {
        id: book_id.clone(),
        updated_at: chrono::Utc::now().to_rfc3339(),
        ..updates
    };
    
    data.books[index] = updated_book.clone();
    save_data(&data)?;
    
    Ok(updated_book)
}

#[tauri::command]
async fn delete_book(book_id: String) -> Result<bool, String> {
    let mut data = load_data()?;
    
    let initial_len = data.books.len();
    data.books.retain(|b| b.id != book_id);
    data.cards.retain(|c| c.book_id != book_id);
    
    if data.books.len() != initial_len {
        save_data(&data)?;
        Ok(true)
    } else {
        Ok(false)
    }
}

#[tauri::command]
async fn get_cards() -> Result<Vec<KnowledgeCard>, String> {
    let data = load_data()?;
    Ok(data.cards)
}

#[tauri::command]
async fn get_random_card() -> Result<Option<KnowledgeCard>, String> {
    let mut data = load_data()?;
    
    if data.cards.is_empty() {
        return Ok(None);
    }
    
    use rand::seq::SliceRandom;
    let mut rng = rand::thread_rng();
    let card = data.cards.choose_mut(&mut rng).ok_or_else(|| "无法选择卡片".to_string())?;
    
    let book_title = data.books.iter()
        .find(|b| b.id == card.book_id)
        .map(|b| b.title.clone());
    
    let mut result = card.clone();
    result.book_title = book_title;
    
    Ok(Some(result))
}

#[tauri::command]
async fn add_card(card: KnowledgeCard) -> Result<KnowledgeCard, String> {
    let mut data = load_data()?;
    
    let book_title = data.books.iter()
        .find(|b| b.id == card.book_id)
        .map(|b| b.title.clone());
    
    let new_card = KnowledgeCard {
        id: uuid::Uuid::new_v4().to_string(),
        book_title,
        created_at: chrono::Utc::now().to_rfc3339(),
        updated_at: chrono::Utc::now().to_rfc3339(),
        ..card
    };
    
    data.cards.push(new_card.clone());
    save_data(&data)?;
    
    Ok(new_card)
}

#[tauri::command]
async fn update_card(card_id: String, updates: KnowledgeCard) -> Result<KnowledgeCard, String> {
    let mut data = load_data()?;
    
    let index = data.cards.iter().position(|c| c.id == card_id)
        .ok_or_else(|| "卡片不存在".to_string())?;
    
    let updated_card = KnowledgeCard {
        id: card_id.clone(),
        updated_at: chrono::Utc::now().to_rfc3339(),
        ..updates
    };
    
    data.cards[index] = updated_card.clone();
    save_data(&data)?;
    
    Ok(updated_card)
}

#[tauri::command]
async fn mark_card_mastered(card_id: String) -> Result<KnowledgeCard, String> {
    let mut data = load_data()?;
    
    let index = data.cards.iter().position(|c| c.id == card_id)
        .ok_or_else(|| "卡片不存在".to_string())?;
    
    data.cards[index].mastered = true;
    data.cards[index].updated_at = chrono::Utc::now().to_rfc3339();
    
    let result = data.cards[index].clone();
    save_data(&data)?;
    
    Ok(result)
}

#[tauri::command]
async fn delete_card(card_id: String) -> Result<bool, String> {
    let mut data = load_data()?;
    
    let initial_len = data.cards.len();
    data.cards.retain(|c| c.id != card_id);
    
    if data.cards.len() != initial_len {
        save_data(&data)?;
        Ok(true)
    } else {
        Ok(false)
    }
}

#[tauri::command]
async fn select_directory(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    let folder = app.dialog().file().blocking_pick_folder();
    Ok(folder.map(|p| p.to_string()))
}

#[tauri::command]
async fn pick_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    let file = app.dialog().file()
        .add_filter("Markdown & Text", &["md", "txt"])
        .blocking_pick_file();
    Ok(file.map(|p| p.to_string()))
}

#[tauri::command]
async fn read_text_file(path: String) -> Result<String, String> {
    let file_path = PathBuf::from(&path);
    if !file_path.exists() {
        return Err(format!("文件不存在: {}", path));
    }
    let mut file = File::open(&file_path).map_err(|e| format!("打开文件失败: {}", e))?;
    let mut content = String::new();
    file.read_to_string(&mut content).map_err(|e| format!("读取文件失败: {}", e))?;
    Ok(content)
}

#[tauri::command]
async fn list_markdown_files(path: String) -> Result<Vec<String>, String> {
    let dir_path = PathBuf::from(&path);
    if !dir_path.exists() || !dir_path.is_dir() {
        return Err(format!("目录不存在: {}", path));
    }
    let mut files = Vec::new();
    fn walk_dir(dir: &PathBuf, files: &mut Vec<String>) -> Result<(), String> {
        let entries = fs::read_dir(dir).map_err(|e| format!("读取目录失败: {}", e))?;
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                walk_dir(&path, files)?;
            } else if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                if ext == "md" || ext == "txt" {
                    files.push(path.to_string_lossy().to_string());
                }
            }
        }
        Ok(())
    }
    walk_dir(&dir_path, &mut files)?;
    Ok(files)
}

#[tauri::command]
async fn save_text_file(path: String, content: String) -> Result<(), String> {
    let file_path = PathBuf::from(&path);
    if let Some(parent) = file_path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("创建目录失败: {}", e))?;
    }
    let mut file = File::create(&file_path).map_err(|e| format!("创建文件失败: {}", e))?;
    file.write_all(content.as_bytes()).map_err(|e| format!("写入文件失败: {}", e))?;
    Ok(())
}

#[tauri::command]
async fn save_file_dialog(app: tauri::AppHandle, default_name: String, content: String) -> Result<bool, String> {
    use tauri_plugin_dialog::DialogExt;
    let file = app.dialog().file()
        .add_filter("Markdown", &["md"])
        .set_file_name(&default_name)
        .blocking_save_file();
    match file {
        Some(path) => {
            let file_path = PathBuf::from(path.to_string());
            if let Some(parent) = file_path.parent() {
                fs::create_dir_all(parent).map_err(|e| format!("创建目录失败: {}", e))?;
            }
            let mut f = File::create(&file_path).map_err(|e| format!("创建文件失败: {}", e))?;
            f.write_all(content.as_bytes()).map_err(|e| format!("写入文件失败: {}", e))?;
            Ok(true)
        }
        None => Ok(false),
    }
}

#[tauri::command]
async fn scan_directory(path: String) -> Result<Vec<Book>, String> {
    let dir_path = PathBuf::from(&path);
    
    if !dir_path.exists() || !dir_path.is_dir() {
        return Err("目录不存在或不是有效目录".to_string());
    }
    
    let mut books = Vec::new();
    let supported_extensions = ["pdf", "epub", "mobi", "azw3", "txt", "md"];
    
    if let Ok(entries) = fs::read_dir(dir_path) {
        for entry in entries.flatten() {
            let file_path = entry.path();
            
            if let Some(ext) = file_path.extension()
                .and_then(|e| e.to_str())
                .map(|e| e.to_lowercase()) {
                
                if supported_extensions.contains(&ext.as_str()) {
                    if let Some(file_name) = file_path.file_stem().and_then(|n| n.to_str()) {
                        let book = Book {
                            id: uuid::Uuid::new_v4().to_string(),
                            title: file_name.to_string(),
                            author: "".to_string(),
                            cover_image: None,
                            description: None,
                            tags: vec![],
                            reading_status: "to-read".to_string(),
                            notes: None,
                            file_path: Some(file_path.to_string_lossy().to_string()),
                            created_at: chrono::Utc::now().to_rfc3339(),
                            updated_at: chrono::Utc::now().to_rfc3339(),
                        };
                        books.push(book);
                    }
                }
            }
        }
    }
    
    Ok(books)
}

#[tauri::command]
async fn get_settings() -> Result<AppSettings, String> {
    let data = load_data()?;
    Ok(data.settings)
}

#[tauri::command]
async fn update_settings(settings: AppSettings) -> Result<AppSettings, String> {
    let mut data = load_data()?;
    data.settings = settings.clone();
    save_data(&data)?;
    Ok(settings)
}

#[tauri::command]
async fn show_float_card(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("float") {
        window.show().map_err(|e| format!("显示窗口失败: {}", e))?;
        window.set_always_on_top(true).map_err(|e| format!("置顶失败: {}", e))?;
        window.emit("float-show", {}).map_err(|e| format!("发送事件失败: {}", e))?;
    } else {
        let _window = WebviewWindowBuilder::new(
            &app,
            "float",
            tauri::WebviewUrl::App("float.html".into()),
        )
        .title("Recap Card")
        .inner_size(320.0, 200.0)
        .decorations(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .resizable(false)
        .build()
        .map_err(|e| format!("创建浮动窗口失败: {}", e))?;
    }
    Ok(())
}

#[tauri::command]
async fn hide_float_card(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("float") {
        window.emit("float-hide", {}).map_err(|e| format!("发送事件失败: {}", e))?;
        window.hide().map_err(|e| format!("隐藏窗口失败: {}", e))?;
    }
    Ok(())
}

#[tauri::command]
async fn float_next_card(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("float") {
        window.emit("float-next", {}).map_err(|e| format!("发送事件失败: {}", e))?;
    }
    Ok(())
}

struct HttpPort(Mutex<u16>);

fn start_http_server(app: tauri::AppHandle) {
    let port = 17321;
    
    let addr = format!("127.0.0.1:{}", port);
    let server = tiny_http::Server::http(&addr).unwrap();
    
    *app.state::<HttpPort>().0.lock().unwrap() = port;
    
    println!("[Recap] HTTP API 启动在 http://{}", addr);
    
    std::thread::spawn(move || {
        for request in server.incoming_requests() {
            let url = request.url().to_string();
            let method = request.method().clone();
            
            let response_body = match (method, url.as_str()) {
                (tiny_http::Method::Post, "/show") => {
                    let _ = app.emit("float-external-show", ());
                    if let Some(window) = app.get_webview_window("float") {
                        let _ = window.show();
                        let _ = window.set_always_on_top(true);
                        let _ = window.emit("float-show", ());
                    } else {
                        let _ = WebviewWindowBuilder::new(
                            &app,
                            "float",
                            tauri::WebviewUrl::App("float.html".into()),
                        )
                        .title("Recap Card")
                        .inner_size(320.0, 200.0)
                        .decorations(false)
                        .always_on_top(true)
                        .skip_taskbar(true)
                        .resizable(false)
                        .build();
                    }
                    r#"{"ok":true,"action":"show"}"#.to_string()
                }
                (tiny_http::Method::Post, "/hide") => {
                    if let Some(window) = app.get_webview_window("float") {
                        let _ = window.emit("float-hide", ());
                        let _ = window.hide();
                    }
                    r#"{"ok":true,"action":"hide"}"#.to_string()
                }
                (tiny_http::Method::Post, "/next") => {
                    if let Some(window) = app.get_webview_window("float") {
                        let _ = window.emit("float-next", ());
                    }
                    r#"{"ok":true,"action":"next"}"#.to_string()
                }
                (tiny_http::Method::Get, "/status") => {
                    let visible = app.get_webview_window("float")
                        .map(|w| w.is_visible().unwrap_or(false))
                        .unwrap_or(false);
                    let data = load_data().unwrap_or_default();
                    serde_json::json!({
                        "ok": true,
                        "float_visible": visible,
                        "total_cards": data.cards.len(),
                        "total_books": data.books.len(),
                    }).to_string()
                }
                (tiny_http::Method::Get, "/card") => {
                    let data = load_data().unwrap_or_default();
                    let unmastered: Vec<_> = data.cards.iter().filter(|c| !c.mastered).collect();
                    if unmastered.is_empty() {
                        serde_json::json!({"ok": false, "error": "no cards"}).to_string()
                    } else {
                        use rand::seq::SliceRandom;
                        let mut rng = rand::thread_rng();
                        if let Some(card) = unmastered.choose(&mut rng) {
                            serde_json::json!({
                                "ok": true,
                                "card": {
                                    "front": card.front,
                                    "back": card.back,
                                    "book_title": card.book_title,
                                    "card_type": card.card_type,
                                }
                            }).to_string()
                        } else {
                            serde_json::json!({"ok": false, "error": "no cards"}).to_string()
                        }
                    }
                }
                _ => {
                    serde_json::json!({
                        "ok": false,
                        "error": "unknown endpoint",
                        "endpoints": ["/show", "/hide", "/next", "/status", "/card"]
                    }).to_string()
                }
            };
            
            let content_type = tiny_http::Header {
                field: "Content-Type".parse().unwrap(),
                value: "application/json".parse().unwrap(),
            };
            let access_control = tiny_http::Header {
                field: "Access-Control-Allow-Origin".parse().unwrap(),
                value: "*".parse().unwrap(),
            };
            
            let response = tiny_http::Response::from_string(&response_body)
                .with_header(content_type)
                .with_header(access_control)
                .with_status_code(200);
            
            let _ = request.respond(response);
        }
    });
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .manage(HttpPort(Mutex::new(0u16)))
        .setup(|app| {
            let show_item = MenuItem::with_id(app, "show", "显示主窗口", true, None::<&str>)?;
            let float_item = MenuItem::with_id(app, "float", "弹出卡片", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
            
            let menu = Menu::with_items(app, &[&show_item, &float_item, &quit_item])?;
            
            let _tray = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Recap - 阅读回顾")
                .on_menu_event(move |app, event| {
                    match event.id.as_ref() {
                        "show" => {
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                        "float" => {
                            if let Some(window) = app.get_webview_window("float") {
                                let _ = window.show();
                                let _ = window.set_always_on_top(true);
                                let _ = window.emit("float-show", ());
                            } else {
                                let app_handle = app.clone();
                                let _ = WebviewWindowBuilder::new(
                                    &app_handle,
                                    "float",
                                    tauri::WebviewUrl::App("float.html".into()),
                                )
                                .title("Recap Card")
                                .inner_size(320.0, 200.0)
                                .decorations(false)
                                .always_on_top(true)
                                .skip_taskbar(true)
                                .resizable(false)
                                .build();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let tauri::tray::TrayIconEvent::Click { .. } = event {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                })
                .build(app)?;
            
            start_http_server(app.handle().clone());
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_books,
            add_book,
            update_book,
            delete_book,
            get_cards,
            get_random_card,
            add_card,
            update_card,
            mark_card_mastered,
            delete_card,
            select_directory,
            pick_file,
            read_text_file,
            list_markdown_files,
            save_text_file,
            save_file_dialog,
            scan_directory,
            get_settings,
            update_settings,
            show_float_card,
            hide_float_card,
            float_next_card,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
