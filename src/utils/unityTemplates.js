/**
 * Unity C# Template Generator
 * Auto-suggest filenames per folder + generate class content.
 */

/* ── Folder → suggested file names ── */
export const FOLDER_SUGGESTIONS = {
  Player: ['PlayerController.cs', 'PlayerMovement.cs'],
  Enemy:  ['EnemyAI.cs'],
  System: ['GameManager.cs', 'UIManager.cs'],
}

/**
 * Return array of suggested file names for a given folder name.
 * Case-insensitive match.
 */
export function getSuggestions(folderName) {
  const key = Object.keys(FOLDER_SUGGESTIONS).find(
    k => k.toLowerCase() === (folderName || '').toLowerCase()
  )
  return key ? FOLDER_SUGGESTIONS[key] : []
}

/* ── Class-specific templates ── */
const TEMPLATES = {
  PlayerController: `using UnityEngine;

public class PlayerController : MonoBehaviour
{
    void Start()
    {
        
    }

    void Update()
    {
        
    }
}
`,

  PlayerMovement: `using UnityEngine;

public class PlayerMovement : MonoBehaviour
{
    [Header("Movement Settings")]
    public float moveSpeed = 5f;
    public float jumpForce = 10f;

    private Rigidbody rb;

    void Start()
    {
        rb = GetComponent<Rigidbody>();
    }

    void Update()
    {
        float horizontal = Input.GetAxis("Horizontal");
        float vertical = Input.GetAxis("Vertical");

        Vector3 movement = new Vector3(horizontal, 0f, vertical) * moveSpeed;
        rb.velocity = new Vector3(movement.x, rb.velocity.y, movement.z);

        if (Input.GetButtonDown("Jump"))
        {
            rb.AddForce(Vector3.up * jumpForce, ForceMode.Impulse);
        }
    }
}
`,

  EnemyAI: `using UnityEngine;
using UnityEngine.AI;

public class EnemyAI : MonoBehaviour
{
    [Header("AI Settings")]
    public float detectionRange = 10f;
    public float attackRange = 2f;

    private Transform player;
    private NavMeshAgent agent;

    void Start()
    {
        agent = GetComponent<NavMeshAgent>();
        player = GameObject.FindGameObjectWithTag("Player")?.transform;
    }

    void Update()
    {
        if (player == null) return;

        float distance = Vector3.Distance(transform.position, player.position);

        if (distance <= detectionRange)
        {
            agent.SetDestination(player.position);
        }
    }
}
`,

  GameManager: `using UnityEngine;

public class GameManager : MonoBehaviour
{
    public static GameManager Instance { get; private set; }

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    void Start()
    {
        
    }
}
`,

  UIManager: `using UnityEngine;
using UnityEngine.UI;

public class UIManager : MonoBehaviour
{
    public static UIManager Instance { get; private set; }

    [Header("UI References")]
    public Text scoreText;
    public GameObject pauseMenu;

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }
        Instance = this;
    }

    public void UpdateScore(int score)
    {
        if (scoreText != null)
            scoreText.text = "Score: " + score;
    }

    public void TogglePause()
    {
        bool isPaused = !pauseMenu.activeSelf;
        pauseMenu.SetActive(isPaused);
        Time.timeScale = isPaused ? 0f : 1f;
    }
}
`,
}

/**
 * Generate C# file content for a given file name.
 * Returns a class-specific template if available,
 * otherwise a generic MonoBehaviour skeleton.
 */
export function generateTemplate(fileName) {
  const baseName = fileName.replace(/\.[^.]+$/, '')
  if (TEMPLATES[baseName]) return TEMPLATES[baseName]

  // Generic MonoBehaviour fallback
  return `using UnityEngine;\n\npublic class ${baseName} : MonoBehaviour\n{\n    void Start()\n    {\n        \n    }\n\n    void Update()\n    {\n        \n    }\n}\n`
}
