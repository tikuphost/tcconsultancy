<?php
/**
 * TC Consultancy FZC — CMS Content Management API
 * Hostinger Business Shared Hosting
 * MySQL Content CRUD for Projects, Blogs, Moderation, Chat, Tags, Users & Settings
 */

require_once __DIR__ . '/config.php';

$type = isset($_GET['type']) ? $_GET['type'] : 'projects';
$method = $_SERVER['REQUEST_METHOD'];

if (!$pdo) {
    json_response([
        'success'       => false,
        'db_configured' => false,
        'data'          => [],
        'message'       => 'Database not initialized.'
    ]);
}

switch ($type) {
    // --------------------------------------------------------------------------
    // SINGLE-REQUEST FAST BOOTSTRAP (ALL PUBLIC WEBSITE SQL DATA IN 1 ROUND-TRIP)
    // --------------------------------------------------------------------------
    case 'bootstrap':
        $settingsStmt = $pdo->query("SELECT setting_key, setting_value FROM website_settings");
        $rawSettings = [];
        $publicSettings = [];
        $sensitiveKeys = ['admin_slug', 'smtp_pass', 'smtp_user', 'smtp_host', 'smtp_port', 'smtp_encryption'];
        while ($row = $settingsStmt->fetch()) {
            $rawSettings[$row['setting_key']] = $row['setting_value'];
            if (is_admin_logged_in() || !in_array($row['setting_key'], $sensitiveKeys, true)) {
                $publicSettings[$row['setting_key']] = $row['setting_value'];
            }
        }

        $decodeJson = function($key, $fallback) use ($rawSettings) {
            if (!isset($rawSettings[$key]) || $rawSettings[$key] === '' || $rawSettings[$key] === null) {
                return $fallback;
            }
            $decoded = json_decode($rawSettings[$key], true);
            return ($decoded !== null) ? $decoded : $fallback;
        };

        $branding = [
            'siteName'          => $rawSettings['site_name'] ?? 'TC Consultancy FZC',
            'siteTagline'       => $rawSettings['site_tagline'] ?? 'Engineering & Project Management',
            'siteLogoUrl'       => $rawSettings['site_logo_url'] ?? '',
            'siteLogoDarkUrl'   => $rawSettings['site_logo_dark_url'] ?? '',
            'siteLogoMobileUrl' => $rawSettings['site_logo_mobile_url'] ?? '',
            'siteFaviconUrl'    => $rawSettings['site_favicon_url'] ?? '',
            'brandingUpdatedAt' => $rawSettings['branding_updated_at'] ?? date('Y-m-d H:i:s'),
        ];

        $projRows = $pdo->query("SELECT * FROM projects ORDER BY is_featured DESC, created_at DESC")->fetchAll();
        $projectsData = array_map(function($r) {
            return [
                'id'          => $r['id'],
                'name'        => $r['name'],
                'service'     => $r['service'],
                'client'      => $r['client'],
                'consultant'  => $r['consultant'],
                'value'       => $r['project_value'],
                'location'    => $r['location'],
                'category'    => $r['category'],
                'status'      => $r['status'],
                'image'       => $r['image'],
                'isFeatured'  => (bool)$r['is_featured'],
                'enabled'     => isset($r['is_enabled']) ? (bool)$r['is_enabled'] : true,
                'coordinates' => !empty($r['coordinates']) ? json_decode($r['coordinates'], true) : null,
                'year'        => $r['year'],
                'description' => $r['description']
            ];
        }, $projRows);

        $blogSql = is_admin_logged_in()
            ? "SELECT * FROM blog_posts ORDER BY published_at DESC"
            : "SELECT * FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC";
        $blogRows = $pdo->query($blogSql)->fetchAll();
        $blogsData = array_map(function($r) {
            return [
                'id'           => $r['id'],
                'title'        => $r['title'],
                'slug'         => $r['slug'],
                'excerpt'      => $r['excerpt'],
                'body'         => $r['body'],
                'coverImage'   => $r['cover_image'],
                'category'     => $r['category'],
                'tags'         => array_map('trim', explode(',', $r['tags'] ?? '')),
                'authorName'   => $r['author_name'],
                'authorRole'   => $r['author_role'],
                'authorAvatar' => $r['author_avatar'],
                'status'       => $r['status'],
                'readTime'     => (int)$r['read_time'],
                'publishedAt'  => $r['published_at']
            ];
        }, $blogRows);

        json_response([
            'success' => true,
            'data' => [
                'settings'           => $publicSettings,
                'branding'           => $branding,
                'page_sections_home' => $decodeJson('page_sections_home', null),
                'about_content'      => $decodeJson('page_about_content', null),
                'about_team'         => $decodeJson('page_about_team', null),
                'services'           => $decodeJson('page_services_list', null),
                'clients'            => $decodeJson('page_clients', null),
                'careers'            => $decodeJson('page_careers_jobs', null),
                'faqs'               => $decodeJson('page_faqs', null),
                'social_links'       => $decodeJson('social_links_config', null),
                'navigation_config'  => $decodeJson('navigation_config', null),
                'footer_config'      => $decodeJson('footer_config', null),
                'projects'           => $projectsData,
                'blogs'              => $blogsData,
            ]
        ]);
        break;

    // --------------------------------------------------------------------------
    // PROJECTS
    // --------------------------------------------------------------------------
    case 'projects':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT * FROM projects ORDER BY is_featured DESC, created_at DESC");
            $rows = $stmt->fetchAll();
            $projects = array_map(function($r) {
                return [
                    'id'          => $r['id'],
                    'name'        => $r['name'],
                    'service'     => $r['service'],
                    'client'      => $r['client'],
                    'consultant'  => $r['consultant'],
                    'value'       => $r['project_value'],
                    'location'    => $r['location'],
                    'category'    => $r['category'],
                    'status'      => $r['status'],
                    'image'       => $r['image'],
                    'isFeatured'  => (bool)$r['is_featured'],
                    'enabled'     => isset($r['is_enabled']) ? (bool)$r['is_enabled'] : true,
                    'coordinates' => !empty($r['coordinates']) ? json_decode($r['coordinates'], true) : null,
                    'year'        => $r['year'],
                    'description' => $r['description']
                ];
            }, $rows);
            json_response(['success' => true, 'data' => $projects]);

        } elseif ($method === 'POST') {
            require_admin_auth();
            $in = get_json_input();
            $id = !empty($in['id']) ? $in['id'] : 'proj-' . time();
            $isEnabled = (isset($in['enabled']) && $in['enabled'] === false) ? 0 : 1;

            try {
                $chkCol = $pdo->query("SHOW COLUMNS FROM projects LIKE 'is_enabled'");
                if (!$chkCol || !$chkCol->fetch()) {
                    $pdo->exec("ALTER TABLE projects ADD COLUMN is_enabled TINYINT(1) NOT NULL DEFAULT 1 AFTER is_featured");
                }
            } catch (Exception $e) {
                // Ignore if already exists
            }

            $stmt = $pdo->prepare("INSERT INTO projects (id, name, service, client, consultant, project_value, location, category, status, image, is_featured, is_enabled, coordinates, year, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), service=VALUES(service), client=VALUES(client), consultant=VALUES(consultant), project_value=VALUES(project_value), location=VALUES(location), category=VALUES(category), status=VALUES(status), image=VALUES(image), is_featured=VALUES(is_featured), is_enabled=VALUES(is_enabled), coordinates=VALUES(coordinates), year=VALUES(year), description=VALUES(description)");
            
            $stmt->execute([
                $id,
                sanitize_string($in['name'] ?? 'Untitled Project'),
                sanitize_string($in['service'] ?? 'Cost Advice'),
                sanitize_string($in['client'] ?? 'Private Client'),
                sanitize_string($in['consultant'] ?? 'TC Consultancy'),
                sanitize_string($in['value'] ?? '0.00'),
                sanitize_string($in['location'] ?? 'UAE'),
                sanitize_string($in['category'] ?? 'Commercial'),
                sanitize_string($in['status'] ?? 'completed'),
                $in['image'] ?? '/images/project-marina-tower.jpg',
                !empty($in['isFeatured']) ? 1 : 0,
                $isEnabled,
                !empty($in['coordinates']) ? json_encode($in['coordinates']) : null,
                sanitize_string($in['year'] ?? date('Y')),
                sanitize_string($in['description'] ?? '')
            ]);
            log_audit_event('PROJECT_SAVED', "Project $id: {$in['name']}");
            json_response(['success' => true, 'id' => $id, 'message' => 'Project saved successfully']);

        } elseif ($method === 'DELETE') {
            require_admin_auth();
            $id = isset($_GET['id']) ? $_GET['id'] : '';
            if (empty($id)) json_response(['success' => false, 'error' => 'Missing project ID'], 400);
            $stmt = $pdo->prepare("DELETE FROM projects WHERE id = ?");
            $stmt->execute([$id]);
            log_audit_event('PROJECT_DELETED', "Project $id removed");
            json_response(['success' => true, 'message' => 'Project deleted']);
        }
        break;

    // --------------------------------------------------------------------------
    // BLOG POSTS & PUBLIC "WRITE FOR US" SUBMISSION
    // --------------------------------------------------------------------------
    case 'blogs':
    case 'blog':
        if ($method === 'GET') {
            $sql = is_admin_logged_in() 
                ? "SELECT * FROM blog_posts ORDER BY published_at DESC" 
                : "SELECT * FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC";
            $stmt = $pdo->query($sql);
            $rows = $stmt->fetchAll();
            $blogs = array_map(function($r) {
                $item = [
                    'id'           => $r['id'],
                    'title'        => $r['title'],
                    'slug'         => $r['slug'],
                    'excerpt'      => $r['excerpt'],
                    'body'         => $r['body'],
                    'coverImage'   => $r['cover_image'],
                    'category'     => $r['category'],
                    'tags'         => array_map('trim', explode(',', $r['tags'])),
                    'authorName'   => $r['author_name'],
                    'authorRole'   => $r['author_role'],
                    'authorAvatar' => $r['author_avatar'],
                    'status'       => $r['status'],
                    'readTime'     => (int)$r['read_time'],
                    'publishedAt'  => $r['published_at']
                ];
                if (is_admin_logged_in()) {
                    $item['contributorEmail'] = $r['contributor_email'] ?? '';
                    $item['moderationFeedback'] = $r['moderation_feedback'] ?? '';
                }
                return $item;
            }, $rows);
            json_response(['success' => true, 'data' => $blogs]);

        } elseif ($method === 'POST') {
            $in = get_json_input();

            // Check if Guest Submission or Admin Post
            $isGuestSubmission = !empty($in['guestSubmission']) || !is_admin_logged_in();

            if ($isGuestSubmission) {
                // Public submission validation
                $authorName = sanitize_string($in['authorName'] ?? '');
                $contributorEmail = filter_var($in['contributorEmail'] ?? '', FILTER_VALIDATE_EMAIL);
                $title = sanitize_string($in['title'] ?? '');
                $body = trim($in['body'] ?? '');
                $category = sanitize_string($in['category'] ?? 'COMMERCIAL MANAGEMENT');

                if (empty($authorName) || !$contributorEmail || empty($title) || empty($body)) {
                    json_response(['success' => false, 'error' => 'Please fill in all required fields (Author name, valid email, title, and article body).'], 400);
                }

                $id = 'guest-post-' . time() . '-' . rand(100, 999);
                $slug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $title)) . '-' . rand(10, 99);
                $excerpt = sanitize_string($in['excerpt'] ?? substr(strip_tags($body), 0, 180) . '...');
                $tags = is_array($in['tags'] ?? null) ? implode(', ', $in['tags']) : ($in['tags'] ?? 'Guest Article, UAE Construction');
                $authorRole = sanitize_string($in['authorRole'] ?? 'Industry Contributor');
                $authorAvatar = !empty($in['authorAvatar']) ? $in['authorAvatar'] : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80';
                $coverImage = !empty($in['coverImage']) ? $in['coverImage'] : 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80';
                $readTime = max(3, ceil(str_word_count(strip_tags($body)) / 180));

                $stmt = $pdo->prepare("INSERT INTO blog_posts (id, title, slug, excerpt, body, cover_image, category, tags, author_name, author_role, author_avatar, contributor_email, moderation_feedback, status, read_time, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'pending', ?, ?)");

                $stmt->execute([
                    $id,
                    $title,
                    $slug,
                    $excerpt,
                    $body,
                    $coverImage,
                    $category,
                    $tags,
                    $authorName,
                    $authorRole,
                    $authorAvatar,
                    $contributorEmail,
                    $readTime,
                    date('Y-m-d')
                ]);

                log_audit_event('GUEST_BLOG_SUBMITTED', "Guest article submitted: $title by $contributorEmail");
                json_response([
                    'success' => true,
                    'message' => 'Thank you! Your article has been received and queued for peer review by the TC Consultancy Editorial Board.',
                    'id'      => $id
                ]);

            } else {
                // Admin Authenticated Post or Status Update
                require_admin_auth();
                $id = !empty($in['id']) ? $in['id'] : 'post-' . time();
                $slug = !empty($in['slug']) ? $in['slug'] : strtolower(preg_replace('/[^a-z0-9]+/i', '-', $in['title'] ?? 'article'));
                $tags = is_array($in['tags'] ?? null) ? implode(', ', $in['tags']) : ($in['tags'] ?? '');
                $status = in_array($in['status'] ?? '', ['published', 'pending', 'rejected', 'revision_requested', 'draft']) ? $in['status'] : 'published';
                $moderationFeedback = sanitize_string($in['moderationFeedback'] ?? '');

                $stmt = $pdo->prepare("INSERT INTO blog_posts (id, title, slug, excerpt, body, cover_image, category, tags, author_name, author_role, author_avatar, contributor_email, moderation_feedback, status, read_time, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), slug=VALUES(slug), excerpt=VALUES(excerpt), body=VALUES(body), cover_image=VALUES(cover_image), category=VALUES(category), tags=VALUES(tags), author_name=VALUES(author_name), author_role=VALUES(author_role), author_avatar=VALUES(author_avatar), contributor_email=VALUES(contributor_email), moderation_feedback=VALUES(moderation_feedback), status=VALUES(status), read_time=VALUES(read_time), published_at=VALUES(published_at)");

                $stmt->execute([
                    $id,
                    sanitize_string($in['title'] ?? 'Untitled Article'),
                    $slug,
                    sanitize_string($in['excerpt'] ?? ''),
                    $in['body'] ?? '',
                    $in['coverImage'] ?? 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
                    sanitize_string($in['category'] ?? 'COMPANY NEWS'),
                    $tags,
                    sanitize_string($in['authorName'] ?? 'Eng. Tariq Al-Mansoor'),
                    sanitize_string($in['authorRole'] ?? 'Managing Director'),
                    $in['authorAvatar'] ?? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                    sanitize_string($in['contributorEmail'] ?? ''),
                    $moderationFeedback,
                    $status,
                    (int)($in['readTime'] ?? 4),
                    $in['publishedAt'] ?? date('Y-m-d')
                ]);

                log_audit_event('BLOG_POST_MODERATED', "Blog Post $id status: $status");
                json_response(['success' => true, 'id' => $id, 'message' => 'Article saved successfully']);
            }

        } elseif ($method === 'DELETE') {
            require_admin_auth();
            $id = isset($_GET['id']) ? $_GET['id'] : '';
            if (empty($id)) json_response(['success' => false, 'error' => 'Missing post ID'], 400);
            $stmt = $pdo->prepare("DELETE FROM blog_posts WHERE id = ?");
            $stmt->execute([$id]);
            log_audit_event('BLOG_POST_DELETED', "Post $id removed");
            json_response(['success' => true, 'message' => 'Article removed']);
        }
        break;

    // --------------------------------------------------------------------------
    // CHAT TAGS
    // --------------------------------------------------------------------------
    case 'chat_tags':
    case 'tags':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT * FROM chat_tags ORDER BY is_system DESC, usage_count DESC");
            $rows = $stmt->fetchAll();
            $tags = array_map(function($r) {
                return [
                    'id'          => $r['id'],
                    'name'        => $r['name'],
                    'label'       => $r['label'],
                    'slug'        => $r['slug'],
                    'color'       => $r['color'],
                    'colour'      => $r['color'],
                    'description' => $r['description'],
                    'isSystem'    => (bool)$r['is_system'],
                    'usageCount'  => (int)$r['usage_count']
                ];
            }, $rows);
            json_response(['success' => true, 'data' => $tags]);

        } elseif ($method === 'POST') {
            require_admin_auth();
            $in = get_json_input();
            $label = trim($in['label'] ?? ($in['name'] ?? 'General'));
            $slug = !empty($in['slug']) ? $in['slug'] : strtolower(preg_replace('/[^a-z0-9]+/i', '-', $label));
            $id = !empty($in['id']) ? $in['id'] : 'tag-' . time();
            $color = $in['color'] ?? ($in['colour'] ?? '#3B82F6');

            $stmt = $pdo->prepare("INSERT INTO chat_tags (id, name, label, slug, color, description, is_system, usage_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), label=VALUES(label), color=VALUES(color), description=VALUES(description)");
            $stmt->execute([
                $id,
                $label,
                $label,
                $slug,
                $color,
                sanitize_string($in['description'] ?? ''),
                !empty($in['isSystem']) ? 1 : 0,
                (int)($in['usageCount'] ?? 0)
            ]);
            json_response(['success' => true, 'id' => $id, 'message' => 'Tag saved']);

        } elseif ($method === 'DELETE') {
            require_admin_auth();
            $id = isset($_GET['id']) ? $_GET['id'] : '';
            if (empty($id)) json_response(['success' => false, 'error' => 'Missing tag ID'], 400);
            $stmt = $pdo->prepare("DELETE FROM chat_tags WHERE id = ? AND is_system = 0");
            $stmt->execute([$id]);
            json_response(['success' => true, 'message' => 'Tag removed']);
        }
        break;

    // --------------------------------------------------------------------------
    // CHAT SESSIONS & MESSAGES (TWO-WAY LIVE SYNC: WEBSITE <-> DASHBOARD)
    // --------------------------------------------------------------------------
    case 'chat_sessions':
        $chatSecret = (defined('DB_PASS') ? DB_PASS : '') . '|' . (defined('DB_NAME') ? DB_NAME : '') . '|' . __DIR__;
        $signChatToken = function($sid) use ($chatSecret) {
            return hash_hmac('sha256', (string)$sid, $chatSecret);
        };

        if ($method === 'GET') {
            require_admin_auth();
            $stmt = $pdo->query("SELECT * FROM chat_sessions ORDER BY updated_at DESC");
            $sessions = $stmt->fetchAll();

            $msgStmt = $pdo->prepare("SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC");

            $result = [];
            foreach ($sessions as $s) {
                $msgStmt->execute([$s['id']]);
                $messages = array_map(function($m) {
                    return [
                        'id'         => $m['id'],
                        'sessionId'  => $m['session_id'],
                        'sender'     => $m['sender'],
                        'senderName' => $m['sender_name'],
                        'message'    => $m['message'],
                        'timestamp'  => $m['timestamp'],
                        'read'       => (bool)$m['is_read']
                    ];
                }, $msgStmt->fetchAll());

                $result[] = [
                    'id'                  => $s['id'],
                    'contactIdentifier'   => $s['contact_identifier'],
                    'customerName'        => $s['customer_name'],
                    'customerEmail'       => $s['customer_email'],
                    'customerCompany'     => $s['customer_company'],
                    'customerCountry'     => $s['customer_country'],
                    'status'              => $s['status'],
                    'priority'            => $s['priority'],
                    'tags'                => !empty($s['tags']) ? json_decode($s['tags'], true) : [],
                    'adminNotes'          => $s['admin_notes'],
                    'staffNotes'          => $s['admin_notes'],
                    'assignedAgent'       => $s['assigned_agent'],
                    'lastMessageText'     => $s['last_message_text'],
                    'lastMessageTime'     => $s['last_message_time'],
                    'unreadAdminCount'    => (int)$s['unread_admin_count'],
                    'unreadStaffCount'    => (int)$s['unread_admin_count'],
                    'unreadCustomerCount' => (int)$s['unread_customer_count'],
                    'createdAt'           => $s['created_at'],
                    'updatedAt'           => $s['updated_at'],
                    'messages'            => $messages
                ];
            }
            json_response(['success' => true, 'data' => $result]);

        } elseif ($method === 'POST' || $method === 'PUT') {
            $in = get_json_input();
            $action = $in['action'] ?? 'send_message';

            // Admin metadata update (status, priority, tags, notes, agent, markRead)
            if ($action === 'update_session' || $method === 'PUT') {
                require_admin_auth();
                $sessionId = sanitize_string($in['sessionId'] ?? ($in['id'] ?? ''));
                if (empty($sessionId)) {
                    json_response(['success' => false, 'error' => 'Missing sessionId'], 400);
                }

                $fields = [];
                $values = [];

                if (isset($in['status'])) {
                    $allowedStatus = ['open', 'active', 'waiting_agent', 'pending', 'resolved', 'closed'];
                    if (in_array($in['status'], $allowedStatus, true)) {
                        $fields[] = 'status = ?';
                        $values[] = $in['status'];
                    }
                }
                if (isset($in['priority'])) {
                    $allowedPriority = ['low', 'normal', 'high', 'urgent'];
                    if (in_array($in['priority'], $allowedPriority, true)) {
                        $fields[] = 'priority = ?';
                        $values[] = $in['priority'];
                    }
                }
                if (isset($in['tags']) && is_array($in['tags'])) {
                    $cleanTags = array_values(array_unique(array_filter(array_map('sanitize_string', $in['tags']))));
                    $fields[] = 'tags = ?';
                    $values[] = json_encode($cleanTags);
                }
                if (array_key_exists('adminNotes', $in) || array_key_exists('staffNotes', $in)) {
                    $notes = sanitize_string((string)($in['adminNotes'] ?? $in['staffNotes'] ?? ''));
                    $fields[] = 'admin_notes = ?';
                    $values[] = $notes;
                }
                if (isset($in['assignedAgent'])) {
                    $fields[] = 'assigned_agent = ?';
                    $values[] = sanitize_string((string)$in['assignedAgent']);
                }
                if (!empty($in['markRead'])) {
                    $fields[] = 'unread_admin_count = 0';
                }

                if (!empty($fields)) {
                    $values[] = $sessionId;
                    $sql = "UPDATE chat_sessions SET " . implode(', ', $fields) . " WHERE id = ?";
                    $upd = $pdo->prepare($sql);
                    $upd->execute($values);
                    if (!empty($in['markRead'])) {
                        $mr = $pdo->prepare("UPDATE chat_messages SET is_read = 1 WHERE session_id = ? AND sender = 'customer'");
                        $mr->execute([$sessionId]);
                    }
                }
                json_response(['success' => true, 'sessionId' => $sessionId, 'message' => 'Session updated']);
            }

            $rawSender = strtolower(trim((string)($in['sender'] ?? 'customer')));
            $isCustomer = ($rawSender === 'customer');
            $sender = $isCustomer ? 'customer' : ($rawSender === 'system' ? 'system' : 'agent');

            // Strictly enforce admin authentication for staff/agent/system messages
            if (!$isCustomer) {
                require_admin_auth();
            }

            $text = trim((string)($in['message'] ?? ''));
            if (empty($text)) {
                json_response(['success' => false, 'error' => 'Message is empty'], 400);
            }
            if (mb_strlen($text) > 4000) {
                $text = mb_substr($text, 0, 4000);
            }

            $sessionId = sanitize_string((string)($in['sessionId'] ?? ''));
            if (empty($sessionId)) {
                $sessionId = 'session-' . time() . '-' . random_int(100, 999);
            }

            $senderName = sanitize_string((string)($in['senderName'] ?? ($isCustomer ? ($in['customerName'] ?? 'Visitor') : ($_SESSION['tc_admin_name'] ?? 'TC Staff'))));
            $nowLabel = date('h:i A');

            // Check if session exists
            $chk = $pdo->prepare("SELECT id, status FROM chat_sessions WHERE id = ?");
            $chk->execute([$sessionId]);
            $existingSession = $chk->fetch();
            $isNewSession = !$existingSession;

            if ($isNewSession) {
                if (!$isCustomer) {
                    json_response(['success' => false, 'error' => 'Chat session not found'], 404);
                }
                $customerName = sanitize_string((string)($in['customerName'] ?? 'Visitor Lead'));
                $customerEmail = filter_var(trim((string)($in['customerEmail'] ?? '')), FILTER_VALIDATE_EMAIL) ?: 'guest@tcconsultancy.in';
                $customerCompany = sanitize_string((string)($in['customerCompany'] ?? 'Direct Client'));
                $customerCountry = sanitize_string((string)($in['customerCountry'] ?? 'UAE'));

                $insSession = $pdo->prepare("INSERT INTO chat_sessions (id, contact_identifier, customer_name, customer_email, customer_company, customer_country, status, priority, tags, last_message_text, last_message_time, unread_admin_count, unread_customer_count) VALUES (?, ?, ?, ?, ?, ?, 'waiting_agent', 'normal', '[\"New Lead\"]', ?, ?, 1, 0)");
                $insSession->execute([
                    $sessionId,
                    $customerEmail,
                    $customerName,
                    $customerEmail,
                    $customerCompany,
                    $customerCountry,
                    $text,
                    $nowLabel
                ]);
            } else {
                // Verify ownership token when customer posts to an existing session
                if ($isCustomer && !is_admin_logged_in()) {
                    $providedToken = (string)($in['customerToken'] ?? '');
                    if (!hash_equals($signChatToken($sessionId), $providedToken)) {
                        json_response(['success' => false, 'error' => 'Session verification required to continue this thread.'], 403);
                    }
                }

                if ($isCustomer) {
                    $reopenStatus = in_array($existingSession['status'], ['resolved', 'closed'], true) ? 'waiting_agent' : $existingSession['status'];
                    $updSession = $pdo->prepare("UPDATE chat_sessions SET status = ?, last_message_text = ?, last_message_time = ?, unread_admin_count = unread_admin_count + 1, unread_customer_count = 0 WHERE id = ?");
                    $updSession->execute([$reopenStatus, $text, $nowLabel, $sessionId]);
                } else {
                    $nextStatus = ($existingSession['status'] === 'waiting_agent') ? 'open' : $existingSession['status'];
                    $updSession = $pdo->prepare("UPDATE chat_sessions SET status = ?, last_message_text = ?, last_message_time = ?, unread_admin_count = 0, unread_customer_count = unread_customer_count + 1 WHERE id = ?");
                    $updSession->execute([$nextStatus, $text, $nowLabel, $sessionId]);
                }
            }

            // Insert Message
            $msgId = 'msg-' . time() . '-' . random_int(100, 999);
            $insMsg = $pdo->prepare("INSERT INTO chat_messages (id, session_id, sender, sender_name, message, timestamp, is_read) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $insMsg->execute([
                $msgId,
                $sessionId,
                $sender,
                $senderName,
                $text,
                $nowLabel,
                $isCustomer ? 0 : 1
            ]);

            // Insert single SLA acknowledgement on brand-new customer session
            if ($isNewSession && $isCustomer) {
                $botId = 'sys-' . time() . '-' . random_int(100, 999);
                $botText = 'Thank you for contacting TC Consultancy FZC. Your inquiry has been routed to our Sharjah engineering desk — a consultant will reply here shortly.';
                $insBot = $pdo->prepare("INSERT INTO chat_messages (id, session_id, sender, sender_name, message, timestamp, is_read) VALUES (?, ?, 'system', 'TC Engineering Desk', ?, ?, 1)");
                $insBot->execute([$botId, $sessionId, $botText, $nowLabel]);
            }

            $resp = [
                'success'   => true,
                'sessionId' => $sessionId,
                'messageId' => $msgId,
                'timestamp' => $nowLabel,
            ];
            if ($isCustomer) {
                $resp['customerToken'] = $signChatToken($sessionId);
            }
            json_response($resp);

        } elseif ($method === 'DELETE') {
            require_admin_auth();
            $id = sanitize_string((string)($_GET['id'] ?? ''));
            if (empty($id)) {
                json_response(['success' => false, 'error' => 'Missing session ID'], 400);
            }
            $pdo->prepare("DELETE FROM chat_messages WHERE session_id = ?")->execute([$id]);
            $pdo->prepare("DELETE FROM chat_sessions WHERE id = ?")->execute([$id]);
            log_audit_event('CHAT_SESSION_DELETED', "Chat thread $id deleted");
            json_response(['success' => true, 'message' => 'Conversation deleted']);
        }
        break;

    // --------------------------------------------------------------------------
    // CHAT CONTINUATION RECOVERY (SECURE TOKEN VERIFICATION)
    // --------------------------------------------------------------------------
    case 'chat_recovery_request':
        if ($method !== 'POST') json_response(['success' => false, 'error' => 'Method not allowed'], 405);
        $in = get_json_input();
        $identifier = trim((string)($in['identifier'] ?? ''));

        if (empty($identifier)) {
            json_response(['success' => false, 'error' => 'Please provide your work email or phone number.'], 400);
        }

        $stmt = $pdo->prepare("SELECT id, customer_name, customer_email FROM chat_sessions WHERE customer_email = ? OR contact_identifier = ? ORDER BY updated_at DESC LIMIT 1");
        $stmt->execute([$identifier, $identifier]);
        $session = $stmt->fetch();

        if (!$session) {
            json_response(['success' => false, 'error' => 'No prior active consultation session was found for this contact.'], 404);
        }

        // Generate cryptographically secure 6-digit single-use verification code
        $code = strval(random_int(100000, 999999));
        $expires = date('Y-m-d H:i:s', time() + 900); // 15 mins

        $tokStmt = $pdo->prepare("INSERT INTO chat_verification_tokens (session_id, contact_identifier, token_code, expires_at) VALUES (?, ?, ?, ?)");
        $tokStmt->execute([$session['id'], $identifier, $code, $expires]);

        log_audit_event('CHAT_RECOVERY_CODE_GENERATED', "Recovery code generated for {$session['id']}");

        json_response([
            'success'   => true,
            'sessionId' => $session['id'],
            'message'   => 'A 6-digit verification code has been generated for your consultation session.'
        ]);
        break;

    case 'chat_recovery_verify':
        if ($method !== 'POST') json_response(['success' => false, 'error' => 'Method not allowed'], 405);
        $in = get_json_input();
        $sessionId = sanitize_string((string)($in['sessionId'] ?? ''));
        $code = trim((string)($in['code'] ?? ''));

        if (empty($sessionId) || empty($code)) {
            json_response(['success' => false, 'error' => 'Session ID and verification code are required.'], 400);
        }

        $stmt = $pdo->prepare("SELECT id FROM chat_verification_tokens WHERE session_id = ? AND token_code = ? AND is_used = 0 AND expires_at > NOW() ORDER BY id DESC LIMIT 1");
        $stmt->execute([$sessionId, $code]);
        $tokenRow = $stmt->fetch();

        if (!$tokenRow) {
            json_response(['success' => false, 'error' => 'Invalid or expired verification code. Please request a new code.'], 401);
        }

        $upd = $pdo->prepare("UPDATE chat_verification_tokens SET is_used = 1 WHERE id = ?");
        $upd->execute([$tokenRow['id']]);

        $chatSecret = (defined('DB_PASS') ? DB_PASS : '') . '|' . (defined('DB_NAME') ? DB_NAME : '') . '|' . __DIR__;
        $token = hash_hmac('sha256', (string)$sessionId, $chatSecret);

        json_response([
            'success'   => true,
            'sessionId' => $sessionId,
            'token'     => $token,
            'message'   => 'Conversation verified successfully.'
        ]);
        break;

    case 'customer_chat_messages':
        $sessionId = sanitize_string((string)($_GET['sessionId'] ?? ''));
        $token = (string)($_GET['token'] ?? '');

        if (empty($sessionId)) {
            json_response(['success' => false, 'error' => 'Missing session ID'], 400);
        }

        $chatSecret = (defined('DB_PASS') ? DB_PASS : '') . '|' . (defined('DB_NAME') ? DB_NAME : '') . '|' . __DIR__;
        $expectedToken = hash_hmac('sha256', (string)$sessionId, $chatSecret);
        if (!is_admin_logged_in() && !hash_equals($expectedToken, $token)) {
            json_response(['success' => false, 'error' => 'Unauthorized conversation access.'], 403);
        }

        $sStmt = $pdo->prepare("SELECT id, customer_name, customer_email, customer_company, customer_country, status, assigned_agent, updated_at FROM chat_sessions WHERE id = ? LIMIT 1");
        $sStmt->execute([$sessionId]);
        $sRow = $sStmt->fetch();
        if (!$sRow) {
            json_response(['success' => false, 'error' => 'Conversation not found'], 404);
        }

        $stmt = $pdo->prepare("SELECT id, session_id, sender, sender_name, message, timestamp, is_read FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC");
        $stmt->execute([$sessionId]);
        $messages = array_map(function($m) {
            return [
                'id'         => $m['id'],
                'sessionId'  => $m['session_id'],
                'sender'     => $m['sender'],
                'senderName' => $m['sender_name'],
                'message'    => $m['message'],
                'timestamp'  => $m['timestamp'],
                'read'       => (bool)$m['is_read']
            ];
        }, $stmt->fetchAll());

        // Clear customer unread counter when visitor fetches transcript
        if (!is_admin_logged_in()) {
            $pdo->prepare("UPDATE chat_sessions SET unread_customer_count = 0 WHERE id = ?")->execute([$sessionId]);
        }

        json_response([
            'success'  => true,
            'session'  => [
                'id'              => $sRow['id'],
                'customerName'    => $sRow['customer_name'],
                'customerEmail'   => $sRow['customer_email'],
                'customerCompany' => $sRow['customer_company'],
                'customerCountry' => $sRow['customer_country'],
                'status'          => $sRow['status'],
                'assignedAgent'   => $sRow['assigned_agent'],
                'updatedAt'       => $sRow['updated_at'],
            ],
            'messages' => $messages
        ]);
        break;

    // --------------------------------------------------------------------------
    // ADMIN USERS & RBAC ROLES
    // --------------------------------------------------------------------------
    case 'admin_users':
        require_admin_auth();
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT id, username, email, name, role, created_at, last_login_at FROM admins ORDER BY id ASC");
            json_response(['success' => true, 'data' => $stmt->fetchAll()]);

        } elseif ($method === 'POST') {
            $in = get_json_input();
            $username = sanitize_string($in['username'] ?? '');
            $email = filter_var($in['email'] ?? '', FILTER_VALIDATE_EMAIL);
            $name = sanitize_string($in['name'] ?? '');
            $role = in_array($in['role'] ?? '', ['super_admin', 'website_admin', 'content_editor', 'blog_moderator', 'support_agent']) ? $in['role'] : 'website_admin';
            $password = $in['password'] ?? '';

            if (empty($username) || !$email || empty($name)) {
                json_response(['success' => false, 'error' => 'Username, valid email, and name are required.'], 400);
            }

            if (!empty($in['id'])) {
                // Update existing user
                if (!empty($password) && strlen($password) >= 8) {
                    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
                    $upd = $pdo->prepare("UPDATE admins SET username = ?, email = ?, name = ?, role = ?, password_hash = ? WHERE id = ?");
                    $upd->execute([$username, $email, $name, $role, $hash, $in['id']]);
                } else {
                    $upd = $pdo->prepare("UPDATE admins SET username = ?, email = ?, name = ?, role = ? WHERE id = ?");
                    $upd->execute([$username, $email, $name, $role, $in['id']]);
                }
                log_audit_event('USER_UPDATED', "User $username updated");
                json_response(['success' => true, 'message' => 'User updated successfully']);
            } else {
                // Create user
                if (empty($password) || strlen($password) < 8) {
                    json_response(['success' => false, 'error' => 'Password must be at least 8 characters long.'], 400);
                }
                $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
                $ins = $pdo->prepare("INSERT INTO admins (username, email, name, password_hash, role) VALUES (?, ?, ?, ?, ?)");
                $ins->execute([$username, $email, $name, $hash, $role]);
                log_audit_event('USER_CREATED', "New user created: $username ($role)");
                json_response(['success' => true, 'message' => 'User account created']);
            }

        } elseif ($method === 'DELETE') {
            $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
            if ($id === 1) {
                json_response(['success' => false, 'error' => 'Primary Super Admin account cannot be deleted.'], 403);
            }
            $stmt = $pdo->prepare("DELETE FROM admins WHERE id = ?");
            $stmt->execute([$id]);
            log_audit_event('USER_DELETED', "User ID $id removed");
            json_response(['success' => true, 'message' => 'User removed']);
        }
        break;

    // --------------------------------------------------------------------------
    // BRANDING & IDENTITY (LOGO, FAVICON, SITE IDENTITY)
    // --------------------------------------------------------------------------
    case 'branding':
        if ($method === 'GET') {
            $keys = ['site_name', 'site_tagline', 'site_logo_url', 'site_logo_dark_url', 'site_logo_mobile_url', 'site_favicon_url', 'branding_updated_at'];
            $inClause = implode(',', array_fill(0, count($keys), '?'));
            $stmt = $pdo->prepare("SELECT setting_key, setting_value FROM website_settings WHERE setting_key IN ($inClause)");
            $stmt->execute($keys);
            $branding = [
                'siteName'          => 'TC Consultancy FZC',
                'siteTagline'       => 'Engineering & Project Management',
                'siteLogoUrl'       => '',
                'siteLogoDarkUrl'   => '',
                'siteLogoMobileUrl' => '',
                'siteFaviconUrl'    => '',
                'brandingUpdatedAt' => date('Y-m-d H:i:s')
            ];
            while ($row = $stmt->fetch()) {
                if ($row['setting_key'] === 'site_name') $branding['siteName'] = $row['setting_value'];
                if ($row['setting_key'] === 'site_tagline') $branding['siteTagline'] = $row['setting_value'];
                if ($row['setting_key'] === 'site_logo_url') $branding['siteLogoUrl'] = $row['setting_value'];
                if ($row['setting_key'] === 'site_logo_dark_url') $branding['siteLogoDarkUrl'] = $row['setting_value'];
                if ($row['setting_key'] === 'site_logo_mobile_url') $branding['siteLogoMobileUrl'] = $row['setting_value'];
                if ($row['setting_key'] === 'site_favicon_url') $branding['siteFaviconUrl'] = $row['setting_value'];
                if ($row['setting_key'] === 'branding_updated_at') $branding['brandingUpdatedAt'] = $row['setting_value'];
            }
            json_response(['success' => true, 'data' => $branding]);

        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $upd = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");

            $mapping = [
                'siteName'          => 'site_name',
                'siteTagline'       => 'site_tagline',
                'siteLogoUrl'       => 'site_logo_url',
                'siteLogoDarkUrl'   => 'site_logo_dark_url',
                'siteLogoMobileUrl' => 'site_logo_mobile_url',
                'siteFaviconUrl'    => 'site_favicon_url',
            ];

            foreach ($mapping as $inKey => $dbKey) {
                if (isset($in[$inKey])) {
                    $val = sanitize_string($in[$inKey]);
                    $upd->execute([$dbKey, $val]);
                }
            }

            $now = date('Y-m-d H:i:s');
            $upd->execute(['branding_updated_at', $now]);
            $upd->execute(['branding_updated_by', $_SESSION['tc_admin_username'] ?? 'admin']);

            log_audit_event('BRANDING_UPDATED', "User {$_SESSION['tc_admin_username']} updated site branding assets");
            json_response(['success' => true, 'message' => 'Branding assets updated successfully', 'updatedAt' => $now]);
        }
        break;

    // --------------------------------------------------------------------------
    // WEBSITE SETTINGS, HOMEPAGE SECTIONS & PAGE META
    // --------------------------------------------------------------------------
    case 'settings':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT setting_key, setting_value FROM website_settings");
            $settings = [];
            while ($row = $stmt->fetch()) {
                // Strictly protect sensitive values from unauthenticated visitors
                if (!is_admin_logged_in()) {
                    if (in_array($row['setting_key'], ['admin_slug', 'smtp_pass', 'smtp_user', 'smtp_host', 'smtp_port', 'smtp_encryption'], true)) {
                        continue;
                    }
                }
                $settings[$row['setting_key']] = $row['setting_value'];
            }
            json_response(['success' => true, 'data' => $settings]);

        } elseif ($method === 'PUT' || $method === 'POST') {
            require_admin_auth();
            $in = get_json_input();
            $upd = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            foreach ($in as $k => $v) {
                // Do not allow updating admin_slug through generic settings endpoint
                if ($k === 'admin_slug') continue;
                if (is_scalar($v)) {
                    $upd->execute([$k, (string)$v]);
                } elseif (is_array($v)) {
                    $upd->execute([$k, json_encode($v)]);
                }
            }
            log_audit_event('SETTINGS_UPDATED', 'Updated website settings');
            json_response(['success' => true, 'message' => 'Settings updated']);
        }
        break;

    // --------------------------------------------------------------------------
    // PAGE SECTIONS (VISUAL SECTION-WISE CMS)
    // --------------------------------------------------------------------------
    case 'page_sections':
        $page = isset($_GET['page']) ? sanitize_string($_GET['page']) : 'all';
        if ($method === 'GET') {
            if ($page !== 'all') {
                $settingKey = 'page_sections_' . $page;
                $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = ?");
                $stmt->execute([$settingKey]);
                $val = $stmt->fetchColumn();
                $data = $val ? json_decode($val, true) : null;
                json_response(['success' => true, 'page' => $page, 'data' => $data]);
            } else {
                // Return all sections
                $stmt = $pdo->query("SELECT setting_key, setting_value FROM website_settings WHERE setting_key LIKE 'page_sections_%'");
                $sections = [];
                while ($row = $stmt->fetch()) {
                    $pName = str_replace('page_sections_', '', $row['setting_key']);
                    $sections[$pName] = json_decode($row['setting_value'], true);
                }
                json_response(['success' => true, 'data' => $sections]);
            }
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $targetPage = isset($in['page']) ? sanitize_string($in['page']) : $page;
            if ($targetPage === 'all' || empty($targetPage)) {
                json_response(['success' => false, 'error' => 'Specific page name is required'], 400);
            }
            $settingKey = 'page_sections_' . $targetPage;
            $payload = isset($in['sections']) ? $in['sections'] : $in;
            $jsonVal = json_encode($payload);

            $stmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $stmt->execute([$settingKey, $jsonVal]);
            log_audit_event('PAGE_SECTIONS_SAVED', "Updated sections for page: $targetPage");
            json_response(['success' => true, 'page' => $targetPage, 'message' => "Sections for $targetPage saved successfully"]);
        }
        break;

    // --------------------------------------------------------------------------
    // FAQS MANAGEMENT
    // --------------------------------------------------------------------------
    case 'faqs':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'page_faqs'");
            $stmt->execute();
            $val = $stmt->fetchColumn();
            $faqs = $val ? json_decode($val, true) : [];
            json_response(['success' => true, 'data' => $faqs]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $items = isset($in['faqs']) ? $in['faqs'] : (is_array($in) ? $in : []);
            $stmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('page_faqs', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $stmt->execute([json_encode($items)]);
            log_audit_event('FAQS_UPDATED', 'Updated FAQ items repository');
            json_response(['success' => true, 'message' => 'FAQs updated successfully', 'count' => count($items)]);
        }
        break;

    // --------------------------------------------------------------------------
    // CLIENTS & STAKEHOLDERS
    // --------------------------------------------------------------------------
    case 'clients':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'page_clients'");
            $stmt->execute();
            $val = $stmt->fetchColumn();
            $clients = $val ? json_decode($val, true) : [];
            json_response(['success' => true, 'data' => $clients]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $items = isset($in['clients']) ? $in['clients'] : (is_array($in) ? $in : []);
            $stmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('page_clients', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $stmt->execute([json_encode($items)]);
            log_audit_event('CLIENTS_UPDATED', 'Updated Clients and Stakeholders catalog');
            json_response(['success' => true, 'message' => 'Clients updated successfully', 'count' => count($items)]);
        }
        break;

    // --------------------------------------------------------------------------
    // CAREERS & OPENINGS
    // --------------------------------------------------------------------------
    case 'careers':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'page_careers_jobs'");
            $stmt->execute();
            $val = $stmt->fetchColumn();
            $jobs = $val ? json_decode($val, true) : [];
            json_response(['success' => true, 'data' => $jobs]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $jobs = isset($in['jobs']) ? $in['jobs'] : (is_array($in) ? $in : []);
            $stmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('page_careers_jobs', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $stmt->execute([json_encode($jobs)]);
            log_audit_event('CAREERS_UPDATED', 'Updated Careers job openings');
            json_response(['success' => true, 'message' => 'Careers updated successfully']);
        }
        break;

    // --------------------------------------------------------------------------
    // ABOUT US: LEADERSHIP & PILLARS
    // --------------------------------------------------------------------------
    case 'about_content':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_key, setting_value FROM website_settings WHERE setting_key IN ('page_about_content', 'page_about_team')");
            $stmt->execute();
            $out = [];
            while ($r = $stmt->fetch()) {
                $out[$r['setting_key']] = json_decode($r['setting_value'], true);
            }
            json_response(['success' => true, 'data' => $out]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $upd = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            if (isset($in['content'])) {
                $upd->execute(['page_about_content', json_encode($in['content'])]);
            }
            if (isset($in['team'])) {
                $upd->execute(['page_about_team', json_encode($in['team'])]);
            }
            log_audit_event('ABOUT_UPDATED', 'Updated About Us page leadership and pillars');
            json_response(['success' => true, 'message' => 'About Us content updated successfully']);
        }
        break;

    // --------------------------------------------------------------------------
    // SERVICES & STAGE WORKFLOWS
    // --------------------------------------------------------------------------
    case 'services_content':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'page_services_list'");
            $stmt->execute();
            $val = $stmt->fetchColumn();
            $services = $val ? json_decode($val, true) : [];
            json_response(['success' => true, 'data' => $services]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $services = isset($in['services']) ? $in['services'] : (is_array($in) ? $in : []);
            $stmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('page_services_list', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $stmt->execute([json_encode($services)]);
            log_audit_event('SERVICES_UPDATED', 'Updated Services disciplines and stages');
            json_response(['success' => true, 'message' => 'Services updated successfully']);
        }
        break;

    // --------------------------------------------------------------------------
    // NAVIGATION & FOOTER CONFIGURATION
    // --------------------------------------------------------------------------
    case 'navigation':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_key, setting_value FROM website_settings WHERE setting_key IN ('navigation_config', 'footer_config')");
            $stmt->execute();
            $res = [];
            while ($r = $stmt->fetch()) {
                $res[$r['setting_key']] = json_decode($r['setting_value'], true);
            }
            json_response(['success' => true, 'data' => $res]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $upd = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            if (isset($in['navigation'])) {
                $upd->execute(['navigation_config', json_encode($in['navigation'])]);
            }
            if (isset($in['footer'])) {
                $upd->execute(['footer_config', json_encode($in['footer'])]);
            }
            log_audit_event('NAVIGATION_UPDATED', 'Updated header navigation and footer configuration');
            json_response(['success' => true, 'message' => 'Navigation & footer updated successfully']);
        }
        break;

    // --------------------------------------------------------------------------
    // SEO SETTINGS (GLOBAL & PER-PAGE)
    // --------------------------------------------------------------------------
    case 'seo':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_key, setting_value FROM website_settings WHERE setting_key IN ('seo_global_config', 'page_meta_config')");
            $stmt->execute();
            $seo = [];
            while ($r = $stmt->fetch()) {
                $seo[$r['setting_key']] = json_decode($r['setting_value'], true);
            }
            json_response(['success' => true, 'data' => $seo]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $upd = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            if (isset($in['global'])) {
                $upd->execute(['seo_global_config', json_encode($in['global'])]);
            }
            if (isset($in['pages'])) {
                $upd->execute(['page_meta_config', json_encode($in['pages'])]);
            }
            log_audit_event('SEO_UPDATED', 'Updated site SEO and page metadata');
            json_response(['success' => true, 'message' => 'SEO configurations updated successfully']);
        }
        break;

    // --------------------------------------------------------------------------
    // CONTACT SUBMISSIONS (CUSTOMER INQUIRIES)
    // --------------------------------------------------------------------------
    case 'contact_submissions':
        require_admin_auth();
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT * FROM contact_messages ORDER BY created_at DESC");
            $rows = $stmt->fetchAll();
            json_response(['success' => true, 'data' => $rows]);
        } elseif ($method === 'POST') {
            $in = get_json_input();
            $id = isset($in['id']) ? (int)$in['id'] : 0;
            $status = in_array($in['status'] ?? '', ['unread', 'read', 'replied', 'archived']) ? $in['status'] : 'read';
            if ($id > 0) {
                $stmt = $pdo->prepare("UPDATE contact_messages SET status = ? WHERE id = ?");
                $stmt->execute([$status, $id]);
                log_audit_event('CONTACT_STATUS_UPDATED', "Inquiry ID $id status set to $status");
                json_response(['success' => true, 'message' => 'Status updated']);
            }
            json_response(['success' => false, 'error' => 'Missing ID'], 400);
        } elseif ($method === 'DELETE') {
            $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
            if ($id > 0) {
                $stmt = $pdo->prepare("DELETE FROM contact_messages WHERE id = ?");
                $stmt->execute([$id]);
                log_audit_event('CONTACT_DELETED', "Inquiry ID $id removed");
                json_response(['success' => true, 'message' => 'Inquiry deleted']);
            }
            json_response(['success' => false, 'error' => 'Missing ID'], 400);
        }
        break;

    // --------------------------------------------------------------------------
    // SOCIAL MEDIA LINKS CONFIGURATION
    // --------------------------------------------------------------------------
    case 'social_links':
        if ($method === 'GET') {
            $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'social_links_config'");
            $stmt->execute();
            $val = $stmt->fetchColumn();
            $links = $val ? json_decode($val, true) : [];
            json_response(['success' => true, 'data' => $links]);
        } elseif ($method === 'POST' || $method === 'PUT') {
            require_admin_auth();
            $in = get_json_input();
            $links = isset($in['links']) ? $in['links'] : (is_array($in) ? $in : []);
            $stmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('social_links_config', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $stmt->execute([json_encode($links)]);
            log_audit_event('SOCIAL_LINKS_UPDATED', 'Updated social media links configuration');
            json_response(['success' => true, 'message' => 'Social media links saved to SQL']);
        }
        break;

    // --------------------------------------------------------------------------
    // AUDIT LOGS
    // --------------------------------------------------------------------------
    case 'audit_logs':
        require_admin_auth();
        $limit = isset($_GET['limit']) ? min((int)$_GET['limit'], 100) : 50;
        $stmt = $pdo->prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?");
        $stmt->bindValue(1, $limit, PDO::PARAM_INT);
        $stmt->execute();
        $logs = $stmt->fetchAll();
        json_response(['success' => true, 'data' => $logs]);
        break;

    default:
        json_response(['success' => false, 'error' => 'Unknown content type'], 400);
}
