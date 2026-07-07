<?php
class mysqli_stmt_polyfill {
    private $pdo_stmt;
    public $insert_id;
    public $error = '';
    private $pdo;

    public function __construct($pdo_stmt, $pdo) {
        $this->pdo_stmt = $pdo_stmt;
        $this->pdo = $pdo;
    }

    public function bind_param($types, &...$vars) {
        foreach ($vars as $index => &$var) {
            // PDO parameters are 1-indexed
            $this->pdo_stmt->bindParam($index + 1, $var);
        }
        return true;
    }

    public function execute() {
        try {
            $res = $this->pdo_stmt->execute();
            $this->insert_id = $this->pdo->lastInsertId();
            return $res;
        } catch (Exception $e) {
            $this->error = $e->getMessage();
            return false;
        }
    }

    public function get_result() {
        return new mysqli_result_polyfill($this->pdo_stmt);
    }
    
    public function close() {
        return true;
    }
}

class mysqli_result_polyfill {
    private $rows = [];
    public $num_rows = 0;
    private $current_index = 0;
    
    public function __construct($pdo_stmt) {
        if ($pdo_stmt) {
            $this->rows = $pdo_stmt->fetchAll(PDO::FETCH_ASSOC);
            $this->num_rows = count($this->rows);
        }
    }

    public function fetch_assoc() {
        if ($this->current_index < $this->num_rows) {
            return $this->rows[$this->current_index++];
        }
        return null;
    }
}

class LocalSqliteMysqli {
    private $pdo;
    public $connect_error = null;
    public $error = null;

    public function __construct($host, $user, $pass, $db) {
        try {
            $db_path = __DIR__ . '/../cr8db.sqlite';
            $is_new = !file_exists($db_path);
            $this->pdo = new PDO('sqlite:' . $db_path);
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            if ($is_new) {
                $schema = file_get_contents(__DIR__ . '/../init_sqlite.sql');
                if ($schema) {
                    $this->pdo->exec($schema);
                }
            }
        } catch (Exception $e) {
            $this->connect_error = $e->getMessage();
        }
    }

    public function prepare($sql) {
        // SQLite polyfills
        $sql = str_replace('NOW()', "datetime('now')", $sql);
        try {
            $stmt = $this->pdo->prepare($sql);
            return new mysqli_stmt_polyfill($stmt, $this->pdo);
        } catch (Exception $e) {
            $this->error = $e->getMessage();
            return false;
        }
    }

    public function set_charset($charset) {
        return true;
    }
    
    public function query($sql) {
        $sql = str_replace('NOW()', "datetime('now')", $sql);
        try {
            $stmt = $this->pdo->query($sql);
            if ($stmt) {
                return new mysqli_result_polyfill($stmt);
            }
            return false;
        } catch (Exception $e) {
            $this->error = $e->getMessage();
            return false;
        }
    }
    
    public function __get($name) {
        if ($name === 'insert_id') {
            return $this->pdo->lastInsertId();
        }
        return null;
    }

    public function close() {
        return true;
    }
}
?>
